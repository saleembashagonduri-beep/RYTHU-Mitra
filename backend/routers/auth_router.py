from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from auth import (
    create_access_token,
    get_current_user,
    hash_password,
    serialize_user,
    verify_password,
)
from database import get_db
from models import CountryConfig, Farm, Notification, User
from schemas import LoginRequest, OnboardingRequest, ProfileUpdateRequest, RegisterRequest

router = APIRouter(prefix="/api/v1", tags=["auth-and-config"])


@router.get("/config/country/{iso_code}")
async def get_country_config(iso_code: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(CountryConfig).where(CountryConfig.iso_code == iso_code.upper()))
    cfg = result.scalar_one_or_none()
    if not cfg:
        raise HTTPException(status_code=404, detail="Country configuration not found")
    return {
        "iso_code": cfg.iso_code,
        "name": cfg.name,
        "default_language": cfg.default_language,
        "supported_languages": cfg.supported_languages,
        "currency_code": cfg.currency_code,
        "currency_symbol": cfg.currency_symbol,
        "measurement_system": cfg.measurement_system,
        "land_units": cfg.land_units,
        "weight_units": cfg.weight_units,
        "temperature_unit": cfg.temperature_unit,
        "date_format": cfg.date_format,
        "time_zone": cfg.time_zone,
        "weather_provider": cfg.weather_provider,
        "market_provider": cfg.market_provider,
        "government_provider": cfg.government_provider,
        "soil_provider": cfg.soil_provider,
        "ai_provider": cfg.ai_provider,
        "language_provider": cfg.language_provider,
    }


@router.post("/auth/register", status_code=status.HTTP_201_CREATED)
async def register(payload: RegisterRequest, db: AsyncSession = Depends(get_db)):
    email = payload.email.strip().lower()
    existing = await db.execute(select(User).where(User.email == email))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="An account with this email already exists")

    user = User(
        full_name=payload.full_name.strip() or "Farmer",
        email=email,
        phone=payload.phone.strip(),
        password_hash=hash_password(payload.password),
        role=payload.role or "Farmer",
        status="Active",
        country=payload.country or "India",
        onboarding_completed=False,
        badges=["New grower"],
        member_since="June 2026",
        joined_label="18 Jun 2026",
    )
    db.add(user)
    await db.flush()

    db.add(
        Notification(
            user_id=user.id,
            title="Welcome to Rythu Mitra",
            category="System",
            message="Complete your farm profile onboarding to unlock tailored weather and crop guidance.",
            priority="normal",
            time_label="Just now",
            is_read=False,
        )
    )
    await db.commit()
    await db.refresh(user)

    token = create_access_token(user)
    return {"access_token": token, "token_type": "bearer", "user": serialize_user(user)}


@router.post("/auth/login")
async def login(payload: LoginRequest, db: AsyncSession = Depends(get_db)):
    email = payload.email.strip().lower()
    result = await db.execute(select(User).where(User.email == email))
    user = result.scalar_one_or_none()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token(user)
    return {"access_token": token, "token_type": "bearer", "user": serialize_user(user)}


@router.get("/auth/me")
async def get_me(current_user: User = Depends(get_current_user)):
    return {"user": serialize_user(current_user)}


@router.put("/auth/onboarding")
async def save_onboarding(
    payload: OnboardingRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if payload.full_name:
        current_user.full_name = payload.full_name.strip()
    if payload.phone is not None:
        current_user.phone = payload.phone.strip()
    if payload.country:
        current_user.country = payload.country
    if payload.state:
        current_user.state = payload.state
    if payload.district:
        current_user.district = payload.district
    if payload.farm_size_tier:
        current_user.farm_size_tier = payload.farm_size_tier
    if payload.farming_type:
        current_user.farming_type = payload.farming_type
    if payload.main_crops is not None:
        current_user.main_crops = payload.main_crops
    if payload.preferred_language:
        current_user.preferred_language = payload.preferred_language
    current_user.onboarding_completed = True

    # Ensure newly onboarded user has a starter farm if they have none yet
    farms_res = await db.execute(select(Farm).where(Farm.user_id == current_user.id))
    if not farms_res.scalars().all():
        size_map = {
            "Under 2 hectares": 1.6,
            "2–10 hectares": 6.4,
            "10–50 hectares": 14.2,
            "50+ hectares": 54.0,
        }
        area = size_map.get(current_user.farm_size_tier, 6.4)
        starter = Farm(
            user_id=current_user.id,
            name=current_user.primary_farm_name or f"{current_user.district or 'My'} Home Farm",
            location=current_user.district or "Warangal",
            state=current_user.state or "Telangana",
            area_ha=area,
            farming_type=current_user.farming_type or "Mixed farming",
            active_fields=2,
            status="Active",
            progress_pct=80,
            soil_type=current_user.soil_type or "Loamy soil",
        )
        db.add(starter)

    await db.commit()
    await db.refresh(current_user)
    return {"user": serialize_user(current_user)}


@router.put("/auth/profile")
async def update_profile(
    payload: ProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    data = payload.model_dump(exclude_unset=True)
    for field, value in data.items():
        setattr(current_user, field, value)
    await db.commit()
    await db.refresh(current_user)
    return {"user": serialize_user(current_user)}
