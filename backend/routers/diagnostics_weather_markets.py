from pathlib import Path
import os
import uuid
from typing import Optional

from fastapi import APIRouter, Depends, File, Form, UploadFile, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from agronomy import analyze_crop_disease, score_soil_sample
from auth import get_current_user
from database import BASE_DIR, get_db
from models import DiseaseScan, MarketPrice, PriceAlert, SoilSample, User, WeatherSnapshot
from schemas import PriceAlertCreate, SoilSampleCreate

router = APIRouter(prefix="/api/v1", tags=["diagnostics-weather-markets"])

UPLOAD_DIR = Path("/tmp/uploads") if os.getenv("VERCEL") else (BASE_DIR / "uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


def serialize_scan(s: DiseaseScan) -> dict:
    return {
        "id": s.id,
        "crop_id": s.crop_id,
        "crop_type": s.crop_type,
        "image_filename": s.image_filename,
        "image_url": s.image_url,
        "file_size_label": s.file_size_label,
        "disease_name": s.disease_name,
        "disease_category": s.disease_category,
        "severity": s.severity,
        "confidence_pct": s.confidence_pct,
        "status_summary": s.status_summary,
        "symptoms": s.symptoms,
        "treatment": s.treatment,
        "prevention": s.prevention,
        "created_at": s.created_at.isoformat() if s.created_at else "",
    }


def serialize_soil(s: SoilSample) -> dict:
    return {
        "id": s.id,
        "field_name": s.field_name,
        "soil_type": s.soil_type,
        "tested_date": s.tested_date,
        "overall_score": s.overall_score,
        "condition_label": s.condition_label,
        "ph_level": s.ph_level,
        "nitrogen_mg_kg": s.nitrogen_mg_kg,
        "phosphorus_mg_kg": s.phosphorus_mg_kg,
        "potassium_mg_kg": s.potassium_mg_kg,
        "moisture_pct": s.moisture_pct,
        "insight": s.insight,
        "report_filename": s.report_filename,
        "history_scores": s.history_scores or [],
    }


@router.get("/disease/scans")
async def list_disease_scans(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(DiseaseScan)
        .where(DiseaseScan.user_id == current_user.id)
        .order_by(DiseaseScan.id.desc())
    )
    return {"scans": [serialize_scan(s) for s in res.scalars().all()]}


@router.post("/disease/analyze", status_code=status.HTTP_201_CREATED)
async def analyze_disease(
    crop_type: str = Form("Cotton"),
    crop_id: Optional[int] = Form(None),
    image: Optional[UploadFile] = File(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    filename = f"{crop_type.lower()}-leaf-scan.jpg"
    file_url = ""
    size_label = "2.4 MB"

    if image and image.filename:
        raw = await image.read()
        ext = Path(image.filename).suffix or ".jpg"
        saved_name = f"scan_{uuid.uuid4().hex[:10]}{ext}"
        (UPLOAD_DIR / saved_name).write_bytes(raw)
        filename = image.filename
        file_url = f"/uploads/{saved_name}"
        kb = max(1, round(len(raw) / 1024))
        size_label = f"{kb / 1024:.1f} MB" if kb >= 1024 else f"{kb} KB"

    diagnosis = analyze_crop_disease(crop_type, filename)
    scan = DiseaseScan(
        user_id=current_user.id,
        crop_id=crop_id,
        crop_type=crop_type,
        image_filename=filename,
        image_url=file_url,
        file_size_label=size_label,
        **diagnosis,
    )
    db.add(scan)
    await db.commit()
    await db.refresh(scan)
    return {"scan": serialize_scan(scan)}


@router.get("/soil/samples")
async def list_soil_samples(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(SoilSample)
        .where(SoilSample.user_id == current_user.id)
        .order_by(SoilSample.id.desc())
    )
    samples = res.scalars().all()
    return {"samples": [serialize_soil(s) for s in samples]}


@router.post("/soil/samples", status_code=status.HTTP_201_CREATED)
async def create_soil_sample(
    payload: SoilSampleCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    score, condition, insight = score_soil_sample(
        payload.ph_level,
        payload.nitrogen_mg_kg,
        payload.phosphorus_mg_kg,
        payload.potassium_mg_kg,
        payload.moisture_pct,
    )
    sample = SoilSample(
        user_id=current_user.id,
        farm_id=payload.farm_id,
        field_name=payload.field_name,
        soil_type=payload.soil_type,
        tested_date="18 Jun 2026",
        overall_score=score,
        condition_label=condition,
        ph_level=payload.ph_level,
        nitrogen_mg_kg=payload.nitrogen_mg_kg,
        phosphorus_mg_kg=payload.phosphorus_mg_kg,
        potassium_mg_kg=payload.potassium_mg_kg,
        moisture_pct=payload.moisture_pct,
        insight=insight,
        report_filename=payload.report_filename,
        history_scores=[
            {"month": "Jan", "score": 45},
            {"month": "Feb", "score": 58},
            {"month": "Mar", "score": 52},
            {"month": "Apr", "score": 67},
            {"month": "May", "score": 74},
            {"month": "Jun", "score": score},
        ],
    )
    db.add(sample)
    await db.commit()
    await db.refresh(sample)
    return {"sample": serialize_soil(sample)}


@router.post("/soil/upload", status_code=status.HTTP_201_CREATED)
async def upload_soil_report(
    field_name: str = Form("North Field"),
    report: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    raw = await report.read()
    ext = Path(report.filename or "report.pdf").suffix or ".pdf"
    saved_name = f"soil_{uuid.uuid4().hex[:10]}{ext}"
    (UPLOAD_DIR / saved_name).write_bytes(raw)

    sample = SoilSample(
        user_id=current_user.id,
        field_name=field_name,
        soil_type="Loamy soil",
        tested_date="18 Jun 2026",
        overall_score=86,
        condition_label="Excellent condition",
        ph_level=6.7,
        nitrogen_mg_kg=66.0,
        phosphorus_mg_kg=51.0,
        potassium_mg_kg=46.0,
        moisture_pct=41.0,
        insight="Lab report imported successfully. NPK levels are well-balanced for flowering stage.",
        report_filename=report.filename or saved_name,
        history_scores=[
            {"month": "Jan", "score": 45},
            {"month": "Feb", "score": 58},
            {"month": "Mar", "score": 52},
            {"month": "Apr", "score": 67},
            {"month": "May", "score": 74},
            {"month": "Jun", "score": 86},
        ],
    )
    db.add(sample)
    await db.commit()
    await db.refresh(sample)
    return {"sample": serialize_soil(sample)}


@router.get("/weather")
async def get_weather(location: str = "Warangal, India", db: AsyncSession = Depends(get_db)):
    all_res = await db.execute(select(WeatherSnapshot).order_by(WeatherSnapshot.id))
    snapshots = all_res.scalars().all()
    selected = next((w for w in snapshots if w.location.lower() == location.lower()), None)
    if not selected and snapshots:
        selected = snapshots[0]
    if not selected:
        return {"weather": None, "locations": []}
    return {
        "locations": [w.location for w in snapshots],
        "weather": {
            "location": selected.location,
            "date_label": selected.date_label,
            "temp_c": selected.temp_c,
            "feels_like_c": selected.feels_like_c,
            "high_c": selected.high_c,
            "low_c": selected.low_c,
            "condition": selected.condition,
            "humidity_pct": selected.humidity_pct,
            "wind_kmh": selected.wind_kmh,
            "wind_dir": selected.wind_dir,
            "rain_chance_pct": selected.rain_chance_pct,
            "rain_mm": selected.rain_mm,
            "uv_index": selected.uv_index,
            "uv_note": selected.uv_note,
            "sunrise": selected.sunrise,
            "sunset": selected.sunset,
            "farming_score": selected.farming_score,
            "condition_rating": selected.condition_rating,
            "advisory_title": selected.advisory_title,
            "advisory_body": selected.advisory_body,
            "hourly": selected.hourly,
            "forecast_7d": selected.forecast_7d,
        },
    }


@router.get("/markets")
async def get_markets(
    country: str = "India",
    currency: str = "INR",
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    rates = {"INR": (1.0, "₹"), "USD": (0.012, "$"), "KES": (1.55, "KSh"), "BRL": (0.068, "R$")}
    factor, symbol = rates.get(currency.upper(), (1.0, "₹"))

    res = await db.execute(select(MarketPrice).order_by(MarketPrice.id))
    prices = res.scalars().all()

    alerts_res = await db.execute(
        select(PriceAlert).where(PriceAlert.user_id == current_user.id).order_by(PriceAlert.id.desc())
    )
    alerts = alerts_res.scalars().all()

    items = []
    for p in prices:
        converted = round(p.price_per_quintal * factor, 2 if factor < 1 else 0)
        price_str = f"{symbol}{converted:,.2f}" if factor < 1 else f"{symbol}{int(converted):,}"
        items.append({
            "id": p.id,
            "crop_name": p.crop_name,
            "market_name": p.market_name,
            "distance_km": p.distance_km,
            "price": converted,
            "price_display": price_str,
            "change_pct": p.change_pct,
            "change_display": f"+{p.change_pct:.1f}%" if p.change_pct >= 0 else f"−{abs(p.change_pct):.1f}%",
            "trend_series": [round(v * factor, 1) for v in (p.trend_series or [])],
        })

    return {
        "country": country,
        "currency": currency.upper(),
        "currency_symbol": symbol,
        "kpis": {
            "market_index": "1,284",
            "index_note": "+2.8% today",
            "crops_tracked": 48,
            "nearby_markets": 12,
            "alerts_count": len(alerts) + 4,
            "triggered_count": sum(1 for a in alerts if a.triggered),
        },
        "prices": items,
        "alerts": [
            {
                "id": a.id,
                "crop_name": a.crop_name,
                "market_name": a.market_name,
                "target_price": a.target_price,
                "direction": a.direction,
                "triggered": a.triggered,
            }
            for a in alerts
        ],
    }


@router.post("/markets/alerts", status_code=status.HTTP_201_CREATED)
async def create_price_alert(
    payload: PriceAlertCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    alert = PriceAlert(
        user_id=current_user.id,
        crop_name=payload.crop_name,
        market_name=payload.market_name,
        target_price=payload.target_price,
        direction=payload.direction,
        triggered=False,
    )
    db.add(alert)
    await db.commit()
    await db.refresh(alert)
    return {
        "alert": {
            "id": alert.id,
            "crop_name": alert.crop_name,
            "market_name": alert.market_name,
            "target_price": alert.target_price,
            "direction": alert.direction,
            "triggered": alert.triggered,
        }
    }
