from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
)
from sqlalchemy.orm import relationship
from database import Base


def utcnow():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(160), unique=True, index=True, nullable=False)
    phone = Column(String(40), default="")
    password_hash = Column(String(256), nullable=False)
    role = Column(String(32), default="Farmer")  # Farmer, Expert, Organization, Admin
    status = Column(String(32), default="Active")  # Active, Review, Suspended
    country = Column(String(80), default="India")
    state = Column(String(80), default="Telangana")
    district = Column(String(80), default="Warangal")
    farm_size_tier = Column(String(64), default="10–50 hectares")
    farming_type = Column(String(64), default="Mixed farming")
    main_crops = Column(JSON, default=lambda: ["Rice", "Cotton", "Maize"])
    preferred_language = Column(String(40), default="English")
    experience_years = Column(Integer, default=16)
    community_points = Column(Integer, default=842)
    primary_farm_name = Column(String(120), default="Green Valley Farm")
    soil_type = Column(String(64), default="Loamy soil")
    badges = Column(JSON, default=lambda: ["Crop mentor", "Helpful farmer"])
    member_since = Column(String(40), default="March 2024")
    joined_label = Column(String(40), default="18 Jun 2026")
    onboarding_completed = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utcnow)


class CountryConfig(Base):
    __tablename__ = "country_configs"

    iso_code = Column(String(8), primary_key=True)
    name = Column(String(80), nullable=False)
    default_language = Column(String(16), nullable=False)
    supported_languages = Column(JSON, nullable=False)
    currency_code = Column(String(16), nullable=False)
    currency_symbol = Column(String(8), nullable=False)
    measurement_system = Column(String(24), default="metric")
    land_units = Column(JSON, default=lambda: ["hectare", "acre"])
    weight_units = Column(JSON, default=lambda: ["kilogram", "quintal", "tonne"])
    temperature_unit = Column(String(8), default="C")
    date_format = Column(String(24), default="dd/MM/yyyy")
    time_zone = Column(String(64), default="Asia/Kolkata")
    weather_provider = Column(String(40), default="openweather")
    market_provider = Column(String(40), default="agri_market_in")
    government_provider = Column(String(40), default="india_gov")
    soil_provider = Column(String(40), default="soilgrid")
    ai_provider = Column(String(40), default="mitra_agronomy")
    language_provider = Column(String(40), default="google_translate")


class Farm(Base):
    __tablename__ = "farms"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    name = Column(String(120), nullable=False)
    location = Column(String(120), nullable=False)
    state = Column(String(80), default="Telangana")
    area_ha = Column(Float, nullable=False)
    farming_type = Column(String(64), default="Mixed farming")
    active_fields = Column(Integer, default=3)
    status = Column(String(32), default="Active")  # Active, Attention
    progress_pct = Column(Integer, default=82)
    soil_type = Column(String(64), default="Loamy soil")
    created_at = Column(DateTime, default=utcnow)

    crops = relationship("Crop", back_populates="farm", cascade="all, delete-orphan")


class Crop(Base):
    __tablename__ = "crops"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    farm_id = Column(Integer, ForeignKey("farms.id"), nullable=True, index=True)
    name = Column(String(120), nullable=False)
    variety = Column(String(120), default="")
    field_name = Column(String(120), default="North Field")
    area_ha = Column(Float, default=5.0)
    planted_date = Column(String(40), default="14 Jun")
    planted_days_ago = Column(Integer, default=46)
    expected_harvest_date = Column(String(40), default="26 July 2026")
    days_to_harvest = Column(Integer, default=18)
    growth_stage = Column(String(80), default="Flowering")
    growth_pct = Column(Integer, default=72)
    health_status = Column(String(32), default="Healthy")  # Healthy, Attention, At Risk
    health_score = Column(Integer, default=94)
    expected_yield_t_ha = Column(Float, default=4.8)
    yield_delta_note = Column(String(64), default="+8% vs target")
    next_irrigation = Column(String(64), default="Today · At 5:30 PM")
    last_fertilizer = Column(String(80), default="8 days · NPK 20:10:10")
    timeline = Column(JSON, default=list)
    created_at = Column(DateTime, default=utcnow)

    farm = relationship("Farm", back_populates="crops")


class DiseaseScan(Base):
    __tablename__ = "disease_scans"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    crop_id = Column(Integer, ForeignKey("crops.id"), nullable=True)
    crop_type = Column(String(64), nullable=False)
    image_filename = Column(String(200), default="cotton-leaf-scan.jpg")
    image_url = Column(String(300), default="")
    file_size_label = Column(String(40), default="2.4 MB")
    disease_name = Column(String(160), nullable=False)
    disease_category = Column(String(120), nullable=False)
    severity = Column(String(40), default="Moderate")
    confidence_pct = Column(Integer, default=94)
    status_summary = Column(String(255), nullable=False)
    symptoms = Column(Text, nullable=False)
    treatment = Column(Text, nullable=False)
    prevention = Column(Text, nullable=False)
    created_at = Column(DateTime, default=utcnow)


class SoilSample(Base):
    __tablename__ = "soil_samples"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    farm_id = Column(Integer, ForeignKey("farms.id"), nullable=True)
    field_name = Column(String(120), default="North Field")
    soil_type = Column(String(64), default="Loamy soil")
    tested_date = Column(String(40), default="12 Jun 2026")
    overall_score = Column(Integer, default=82)
    condition_label = Column(String(64), default="Good condition")
    ph_level = Column(Float, default=6.8)
    nitrogen_mg_kg = Column(Float, default=62.0)
    phosphorus_mg_kg = Column(Float, default=48.0)
    potassium_mg_kg = Column(Float, default=31.0)
    moisture_pct = Column(Float, default=38.0)
    insight = Column(Text, default="")
    report_filename = Column(String(200), default="")
    history_scores = Column(JSON, default=lambda: [
        {"month": "Jan", "score": 45},
        {"month": "Feb", "score": 58},
        {"month": "Mar", "score": 52},
        {"month": "Apr", "score": 67},
        {"month": "May", "score": 74},
        {"month": "Jun", "score": 82},
    ])
    created_at = Column(DateTime, default=utcnow)


class WeatherSnapshot(Base):
    __tablename__ = "weather_snapshots"

    id = Column(Integer, primary_key=True, index=True)
    location = Column(String(120), unique=True, nullable=False)
    date_label = Column(String(64), default="Tuesday, 18 June")
    temp_c = Column(Integer, default=28)
    feels_like_c = Column(Integer, default=30)
    high_c = Column(Integer, default=32)
    low_c = Column(Integer, default=24)
    condition = Column(String(80), default="Clear skies")
    humidity_pct = Column(Integer, default=64)
    wind_kmh = Column(Integer, default=12)
    wind_dir = Column(String(64), default="From southeast")
    rain_chance_pct = Column(Integer, default=20)
    rain_mm = Column(String(40), default="0.4 mm expected")
    uv_index = Column(String(32), default="7 High")
    uv_note = Column(String(64), default="Protection advised")
    sunrise = Column(String(32), default="5:38 AM")
    sunset = Column(String(32), default="6:48 PM")
    farming_score = Column(Integer, default=86)
    condition_rating = Column(String(64), default="Excellent conditions")
    advisory_title = Column(String(160), default="Plan irrigation for early evening")
    advisory_body = Column(Text, default="")
    hourly = Column(JSON, default=list)
    forecast_7d = Column(JSON, default=list)


class MarketPrice(Base):
    __tablename__ = "market_prices"

    id = Column(Integer, primary_key=True, index=True)
    country = Column(String(64), default="India")
    currency_code = Column(String(12), default="INR")
    currency_symbol = Column(String(8), default="₹")
    crop_name = Column(String(100), nullable=False)
    market_name = Column(String(120), nullable=False)
    distance_km = Column(Integer, default=14)
    price_per_quintal = Column(Float, nullable=False)
    change_pct = Column(Float, default=0.0)
    trend_series = Column(JSON, default=list)
    updated_at = Column(DateTime, default=utcnow)


class PriceAlert(Base):
    __tablename__ = "price_alerts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    crop_name = Column(String(100), nullable=False)
    market_name = Column(String(120), default="Warangal APMC")
    target_price = Column(Float, nullable=False)
    direction = Column(String(16), default="above")
    triggered = Column(Boolean, default=False)
    created_at = Column(DateTime, default=utcnow)


class AiConversation(Base):
    __tablename__ = "ai_conversations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    title = Column(String(160), nullable=False)
    bucket = Column(String(24), default="TODAY")  # TODAY, PREVIOUS
    language = Column(String(40), default="English")
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)

    messages = relationship(
        "AiMessage",
        back_populates="conversation",
        cascade="all, delete-orphan",
        order_by="AiMessage.id",
    )


class AiMessage(Base):
    __tablename__ = "ai_messages"

    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(Integer, ForeignKey("ai_conversations.id"), nullable=False, index=True)
    role = Column(String(20), nullable=False)  # user, assistant
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=utcnow)

    conversation = relationship("AiConversation", back_populates="messages")


class CalendarActivity(Base):
    __tablename__ = "calendar_activities"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    crop_id = Column(Integer, ForeignKey("crops.id"), nullable=True)
    title = Column(String(160), nullable=False)
    category = Column(String(32), default="irrigate")  # irrigate, fertilize, scan-event, harvest
    field_name = Column(String(120), default="North Field")
    activity_date = Column(String(16), nullable=False)  # YYYY-MM-DD
    activity_time = Column(String(32), default="5:30 PM")
    status = Column(String(24), default="planned")  # planned, completed
    notes = Column(Text, default="")
    created_at = Column(DateTime, default=utcnow)


class CommunityGroup(Base):
    __tablename__ = "community_groups"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    members_label = Column(String(40), default="12k members")
    category = Column(String(64), default="Crop Group")
    description = Column(Text, default="")


class CommunityPost(Base):
    __tablename__ = "community_posts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    author_name = Column(String(120), nullable=False)
    author_initials = Column(String(8), nullable=False)
    avatar_variant = Column(Integer, default=0)
    group_name = Column(String(120), default="Cotton Growers")
    time_label = Column(String(40), default="Just now")
    content = Column(Text, nullable=False)
    image_variant = Column(Integer, default=0)
    likes_count = Column(Integer, default=0)
    comments_count = Column(Integer, default=0)
    liked_by = Column(JSON, default=list)
    created_at = Column(DateTime, default=utcnow)

    comments = relationship("CommunityComment", back_populates="post", cascade="all, delete-orphan")


class CommunityComment(Base):
    __tablename__ = "community_comments"

    id = Column(Integer, primary_key=True, index=True)
    post_id = Column(Integer, ForeignKey("community_posts.id"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    author_name = Column(String(120), nullable=False)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=utcnow)

    post = relationship("CommunityPost", back_populates="comments")


class KnowledgeArticle(Base):
    __tablename__ = "knowledge_articles"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    category = Column(String(80), default="Climate-smart farming")
    read_time = Column(String(40), default="8 min read")
    author = Column(String(120), default="Dr. Maya Rao")
    content_type = Column(String(40), default="Article")  # Article, Crop guide, Tutorial, Moderation
    summary = Column(Text, default="")
    body = Column(Text, default="")
    status = Column(String(32), default="Published")  # Published, Draft, Review
    updated_label = Column(String(40), default="Today")
    created_at = Column(DateTime, default=utcnow)


class GovernmentScheme(Base):
    __tablename__ = "government_schemes"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    provider = Column(String(120), default="Government of India")
    category = Column(String(80), default="Income assistance")
    benefit_summary = Column(String(200), default="₹6,000/year direct support")
    eligibility_note = Column(Text, default="")
    deadline_label = Column(String(64), default="Open")
    status = Column(String(32), default="Active")
    created_at = Column(DateTime, default=utcnow)


class SchemeApplication(Base):
    __tablename__ = "scheme_applications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    scheme_id = Column(Integer, ForeignKey("government_schemes.id"), nullable=False)
    status = Column(String(32), default="Submitted")  # Submitted, Approved, Under review
    created_at = Column(DateTime, default=utcnow)


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    title = Column(String(200), nullable=False)
    category = Column(String(48), default="Weather alert")  # Weather alert, Crop health, Market update
    message = Column(Text, default="")
    priority = Column(String(24), default="normal")  # high, normal
    time_label = Column(String(48), default="Just now")
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=utcnow)


class ContactMessage(Base):
    __tablename__ = "contact_messages"

    id = Column(Integer, primary_key=True, index=True)
    first_name = Column(String(80), nullable=False)
    last_name = Column(String(80), default="")
    email = Column(String(160), nullable=False)
    contact_type = Column(String(64), default="Farmer")
    message = Column(Text, nullable=False)
    created_at = Column(DateTime, default=utcnow)
