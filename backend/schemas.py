from typing import List, Optional, Any
from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    email: str
    password: str


class RegisterRequest(BaseModel):
    full_name: str
    email: str
    phone: str = ""
    country: str = "India"
    password: str
    role: str = "Farmer"


class OnboardingRequest(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    country: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    farm_size_tier: Optional[str] = None
    farming_type: Optional[str] = None
    main_crops: Optional[List[str]] = None
    preferred_language: Optional[str] = None


class ProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    country: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    farming_type: Optional[str] = None
    main_crops: Optional[List[str]] = None
    preferred_language: Optional[str] = None
    experience_years: Optional[int] = None
    primary_farm_name: Optional[str] = None
    soil_type: Optional[str] = None


class FarmCreate(BaseModel):
    name: str
    location: str
    state: str = "Telangana"
    area_ha: float
    farming_type: str = "Mixed farming"
    active_fields: int = 3
    status: str = "Active"
    soil_type: str = "Loamy soil"


class FarmUpdate(BaseModel):
    name: Optional[str] = None
    location: Optional[str] = None
    area_ha: Optional[float] = None
    farming_type: Optional[str] = None
    status: Optional[str] = None
    progress_pct: Optional[int] = None


class CropCreate(BaseModel):
    farm_id: Optional[int] = None
    name: str
    variety: str = ""
    field_name: str = "North Field"
    area_ha: float = 5.0
    planted_date: str = "14 Jun"
    expected_harvest_date: str = "26 July 2026"
    days_to_harvest: int = 30
    growth_stage: str = "Vegetative"
    growth_pct: int = 45
    health_status: str = "Healthy"
    health_score: int = 92
    expected_yield_t_ha: float = 4.5
    next_irrigation: str = "Tomorrow · 6:00 AM"
    last_fertilizer: str = "5 days · NPK 20:10:10"


class CropUpdate(BaseModel):
    name: Optional[str] = None
    field_name: Optional[str] = None
    area_ha: Optional[float] = None
    growth_stage: Optional[str] = None
    growth_pct: Optional[int] = None
    health_status: Optional[str] = None
    health_score: Optional[int] = None
    expected_yield_t_ha: Optional[float] = None
    next_irrigation: Optional[str] = None
    last_fertilizer: Optional[str] = None


class SoilSampleCreate(BaseModel):
    farm_id: Optional[int] = None
    field_name: str = "North Field"
    soil_type: str = "Loamy soil"
    ph_level: float = 6.8
    nitrogen_mg_kg: float = 62.0
    phosphorus_mg_kg: float = 48.0
    potassium_mg_kg: float = 31.0
    moisture_pct: float = 38.0
    report_filename: str = ""


class PriceAlertCreate(BaseModel):
    crop_name: str
    market_name: str = "Warangal APMC"
    target_price: float
    direction: str = "above"


class ConversationCreate(BaseModel):
    title: str = "New farm advisory"
    language: str = "English"


class ChatMessageCreate(BaseModel):
    content: str
    language: str = "English"


class ActivityCreate(BaseModel):
    crop_id: Optional[int] = None
    title: str
    category: str = "irrigate"  # irrigate, fertilize, scan-event, harvest
    field_name: str = "North Field"
    activity_date: str = "2026-06-18"
    activity_time: str = "5:30 PM"
    notes: str = ""


class ActivityUpdate(BaseModel):
    status: Optional[str] = None
    title: Optional[str] = None
    activity_date: Optional[str] = None
    activity_time: Optional[str] = None


class PostCreate(BaseModel):
    content: str
    group_name: str = "Telangana Rice Growers"


class CommentCreate(BaseModel):
    content: str


class ContactCreate(BaseModel):
    first_name: str
    last_name: str = ""
    email: str
    contact_type: str = "Farmer"
    message: str


class AdminUserCreate(BaseModel):
    full_name: str
    email: str
    country: str = "India"
    role: str = "Farmer"
    status: str = "Active"


class AdminUserStatusUpdate(BaseModel):
    status: str
    role: Optional[str] = None


class AdminContentCreate(BaseModel):
    title: str
    content_type: str = "Article"
    author: str = "Dr. Maya Rao"
    category: str = "Agronomy"
    summary: str = ""
    body: str = ""
    status: str = "Published"


class AdminContentUpdate(BaseModel):
    status: str
