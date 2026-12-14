from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from auth import hash_password
from models import (
    AiConversation,
    AiMessage,
    CalendarActivity,
    CommunityComment,
    CommunityGroup,
    CommunityPost,
    CountryConfig,
    Crop,
    DiseaseScan,
    Farm,
    GovernmentScheme,
    KnowledgeArticle,
    MarketPrice,
    Notification,
    PriceAlert,
    SchemeApplication,
    SoilSample,
    User,
    WeatherSnapshot,
)


async def seed_database(db: AsyncSession):
    # Check if already seeded
    existing = await db.execute(select(User).where(User.email == "arjun@rythumitra.ag"))
    if existing.scalar_one_or_none():
        return

    # 1. Country configs (preserves /api/v1/config/country/{iso_code})
    countries = [
        CountryConfig(
            iso_code="IN",
            name="India",
            default_language="hi",
            supported_languages=["hi", "en", "te"],
            currency_code="INR",
            currency_symbol="₹",
            measurement_system="metric",
            land_units=["hectare", "acre"],
            weight_units=["kilogram", "quintal", "tonne"],
            temperature_unit="C",
            date_format="dd/MM/yyyy",
            time_zone="Asia/Kolkata",
            weather_provider="openweather",
            market_provider="agri_market_in",
            government_provider="india_gov",
            soil_provider="soilgrid",
            ai_provider="vertex_ai",
            language_provider="google_translate",
        ),
        CountryConfig(
            iso_code="KE",
            name="Kenya",
            default_language="sw",
            supported_languages=["sw", "en"],
            currency_code="KES",
            currency_symbol="KSh",
            measurement_system="metric",
            time_zone="Africa/Nairobi",
            market_provider="kamis_ke",
            government_provider="kilimo_ke",
        ),
        CountryConfig(
            iso_code="BR",
            name="Brazil",
            default_language="pt",
            supported_languages=["pt", "en"],
            currency_code="BRL",
            currency_symbol="R$",
            measurement_system="metric",
            time_zone="America/Sao_Paulo",
            market_provider="cepea_br",
            government_provider="mapa_br",
        ),
        CountryConfig(
            iso_code="US",
            name="United States",
            default_language="en",
            supported_languages=["en", "es"],
            currency_code="USD",
            currency_symbol="$",
            measurement_system="imperial",
            land_units=["acre", "hectare"],
            weight_units=["bushel", "pound", "ton"],
            temperature_unit="F",
            date_format="MM/dd/yyyy",
            time_zone="America/Chicago",
            market_provider="usda_ams",
            government_provider="usda_gov",
        ),
    ]
    db.add_all(countries)

    # 2. Users (Primary farmer + Admin table members)
    arjun = User(
        full_name="Arjun Reddy",
        email="arjun@rythumitra.ag",
        phone="+91 98765 43210",
        password_hash=hash_password("farmer123"),
        role="Farmer",
        status="Active",
        country="India",
        state="Telangana",
        district="Warangal",
        farm_size_tier="10–50 hectares",
        farming_type="Mixed crop farming",
        main_crops=["Rice", "Cotton", "Maize"],
        preferred_language="English",
        experience_years=16,
        community_points=842,
        primary_farm_name="Green Valley Farm",
        soil_type="Loamy soil",
        badges=["Crop mentor", "Helpful farmer"],
        member_since="March 2024",
        joined_label="18 Jun 2026",
        onboarding_completed=True,
    )
    amara = User(
        full_name="Amara Okafor",
        email="amara@rythumitra.ag",
        phone="+234 803 555 0142",
        password_hash=hash_password("expert123"),
        role="Expert",
        status="Active",
        country="Nigeria",
        state="Oyo",
        district="Ibadan",
        farming_type="Agronomy advisory",
        main_crops=["Maize", "Cassava"],
        joined_label="17 Jun 2026",
    )
    carlos = User(
        full_name="Carlos Silva",
        email="carlos@rythumitra.ag",
        phone="+55 11 98888 1234",
        password_hash=hash_password("farmer123"),
        role="Farmer",
        status="Review",
        country="Brazil",
        state="Mato Grosso",
        district="Sorriso",
        farming_type="Crop farming",
        main_crops=["Soybean", "Maize"],
        joined_label="17 Jun 2026",
    )
    maya_org = User(
        full_name="Maya Chen",
        email="maya.chen@rythumitra.ag",
        phone="+65 6123 4567",
        password_hash=hash_password("org12345"),
        role="Organization",
        status="Active",
        country="Singapore",
        state="Central",
        district="Singapore",
        farming_type="Agri-Tech Cooperative",
        main_crops=["Rice", "Vegetables"],
        joined_label="16 Jun 2026",
    )
    db.add_all([arjun, amara, carlos, maya_org])
    await db.flush()

    # 3. Farms for Arjun
    green_valley = Farm(
        user_id=arjun.id,
        name="Green Valley Farm",
        location="Warangal",
        state="Telangana",
        area_ha=14.2,
        farming_type="Mixed farming",
        active_fields=4,
        status="Active",
        progress_pct=82,
        soil_type="Loamy soil",
    )
    riverside = Farm(
        user_id=arjun.id,
        name="Riverside Fields",
        location="Karimnagar",
        state="Telangana",
        area_ha=9.6,
        farming_type="Crop farming",
        active_fields=3,
        status="Attention",
        progress_pct=69,
        soil_type="Alluvial clay",
    )
    hill_view = Farm(
        user_id=arjun.id,
        name="Hill View Plot",
        location="Warangal",
        state="Telangana",
        area_ha=4.6,
        farming_type="Organic farming",
        active_fields=1,
        status="Active",
        progress_pct=56,
        soil_type="Red sandy loam",
    )
    db.add_all([green_valley, riverside, hill_view])
    await db.flush()

    # 4. Crops for Arjun
    basmati = Crop(
        user_id=arjun.id,
        farm_id=green_valley.id,
        name="Basmati Rice",
        variety="Pusa Basmati 1121",
        field_name="North Field",
        area_ha=14.2,
        planted_date="14 Jun",
        planted_days_ago=46,
        expected_harvest_date="26 July 2026",
        days_to_harvest=18,
        growth_stage="Flowering",
        growth_pct=72,
        health_status="Healthy",
        health_score=94,
        expected_yield_t_ha=4.8,
        yield_delta_note="+8% vs target",
        next_irrigation="Today · At 5:30 PM",
        last_fertilizer="8 days · NPK 20:10:10",
        timeline=[
            {"icon": "check", "stage": "Land preparation", "date": "Completed · 02 Jun", "current": False},
            {"icon": "check", "stage": "Sowing", "date": "Completed · 14 Jun", "current": False},
            {"icon": "sprout", "stage": "Flowering", "date": "Current stage · Day 46", "current": True},
            {"icon": "calendar", "stage": "Grain filling", "date": "Expected · 28 Jun", "current": False},
            {"icon": "farm", "stage": "Harvest", "date": "Expected · 26 Jul", "current": False},
        ],
    )
    cotton = Crop(
        user_id=arjun.id,
        farm_id=riverside.id,
        name="Cotton",
        variety="Bt Bollgard II",
        field_name="South Block",
        area_ha=5.6,
        planted_date="02 May",
        planted_days_ago=62,
        expected_harvest_date="24 Aug 2026",
        days_to_harvest=52,
        growth_stage="Boll development",
        growth_pct=64,
        health_status="Attention",
        health_score=78,
        expected_yield_t_ha=2.9,
        yield_delta_note="Monitor whitefly",
        next_irrigation="Tomorrow · 6:00 AM",
        last_fertilizer="12 days · Potash booster",
        timeline=[
            {"icon": "check", "stage": "Land preparation", "date": "Completed · 20 Apr", "current": False},
            {"icon": "check", "stage": "Sowing", "date": "Completed · 02 May", "current": False},
            {"icon": "sprout", "stage": "Boll development", "date": "Current stage · Day 62", "current": True},
            {"icon": "calendar", "stage": "Boll opening", "date": "Expected · 28 Jul", "current": False},
            {"icon": "farm", "stage": "Picking", "date": "Expected · 24 Aug", "current": False},
        ],
    )
    sweet_corn = Crop(
        user_id=arjun.id,
        farm_id=hill_view.id,
        name="Sweet Corn",
        variety="Sugar-75 Hybrid",
        field_name="East Field",
        area_ha=4.6,
        planted_date="22 May",
        planted_days_ago=27,
        expected_harvest_date="15 Aug 2026",
        days_to_harvest=44,
        growth_stage="Vegetative",
        growth_pct=41,
        health_status="Healthy",
        health_score=91,
        expected_yield_t_ha=6.2,
        yield_delta_note="+11% vs target",
        next_irrigation="Thu · 6:00 AM",
        last_fertilizer="2 days · Urea top-dress",
        timeline=[
            {"icon": "check", "stage": "Land preparation", "date": "Completed · 12 May", "current": False},
            {"icon": "check", "stage": "Sowing", "date": "Completed · 22 May", "current": False},
            {"icon": "sprout", "stage": "Vegetative", "date": "Current stage · Day 27", "current": True},
            {"icon": "calendar", "stage": "Tasseling", "date": "Expected · 12 Jul", "current": False},
            {"icon": "farm", "stage": "Harvest", "date": "Expected · 15 Aug", "current": False},
        ],
    )
    db.add_all([basmati, cotton, sweet_corn])
    await db.flush()

    # 5. Disease scan history
    db.add(
        DiseaseScan(
            user_id=arjun.id,
            crop_id=cotton.id,
            crop_type="Cotton",
            image_filename="cotton-leaf-scan.jpg",
            image_url="",
            file_size_label="2.4 MB",
            disease_name="Cotton leaf curl virus",
            disease_category="Viral disease",
            severity="Moderate",
            confidence_pct=94,
            status_summary="Moderate attention needed — Early treatment can limit spread to nearby plants.",
            symptoms="Upward curling, yellowing veins, and reduced leaf size.",
            treatment="Remove severely affected plants. Apply imidacloprid to control whitefly vectors.",
            prevention="Use resistant varieties and maintain a 2-week field monitoring schedule.",
        )
    )

    # 6. Soil sample
    db.add(
        SoilSample(
            user_id=arjun.id,
            farm_id=green_valley.id,
            field_name="North Field",
            soil_type="Loamy soil",
            tested_date="12 Jun 2026",
            overall_score=82,
            condition_label="Good condition",
            ph_level=6.8,
            nitrogen_mg_kg=62.0,
            phosphorus_mg_kg=48.0,
            potassium_mg_kg=31.0,
            moisture_pct=38.0,
            insight="Potassium is slightly below the ideal range. Add 18–22 kg/ha before the next irrigation.",
            report_filename="north-field-june-2026.pdf",
            history_scores=[
                {"month": "Jan", "score": 45},
                {"month": "Feb", "score": 58},
                {"month": "Mar", "score": 52},
                {"month": "Apr", "score": 67},
                {"month": "May", "score": 74},
                {"month": "Jun", "score": 82},
            ],
        )
    )

    # 7. Weather snapshots
    db.add_all([
        WeatherSnapshot(
            location="Warangal, India",
            date_label="Tuesday, 18 June",
            temp_c=28,
            feels_like_c=30,
            high_c=32,
            low_c=24,
            condition="Clear skies",
            humidity_pct=64,
            wind_kmh=12,
            wind_dir="From southeast",
            rain_chance_pct=20,
            rain_mm="0.4 mm expected",
            uv_index="7 High",
            uv_note="Protection advised",
            sunrise="5:38 AM",
            sunset="6:48 PM",
            farming_score=86,
            condition_rating="Excellent conditions",
            advisory_title="Plan irrigation for early evening",
            advisory_body="Low wind and moderate temperatures between 5:30–7:00 PM will reduce water loss by approximately 18%.",
            hourly=[
                {"time": "Now", "temp": "28°", "rain": "5%", "icon": "spark"},
                {"time": "11 AM", "temp": "29°", "rain": "5%", "icon": "spark"},
                {"time": "12 PM", "temp": "30°", "rain": "5%", "icon": "spark"},
                {"time": "1 PM", "temp": "31°", "rain": "5%", "icon": "spark"},
                {"time": "2 PM", "temp": "32°", "rain": "5%", "icon": "spark"},
                {"time": "3 PM", "temp": "31°", "rain": "5%", "icon": "spark"},
                {"time": "4 PM", "temp": "30°", "rain": "30%", "icon": "cloud"},
                {"time": "5 PM", "temp": "29°", "rain": "30%", "icon": "cloud"},
            ],
            forecast_7d=[
                {"day": "Tue", "condition": "Clear skies", "high": 32, "low": 24, "rain": "20%"},
                {"day": "Wed", "condition": "Evening showers", "high": 30, "low": 23, "rain": "75%"},
                {"day": "Thu", "condition": "Partly cloudy", "high": 29, "low": 22, "rain": "35%"},
                {"day": "Fri", "condition": "Sunny", "high": 31, "low": 23, "rain": "10%"},
                {"day": "Sat", "condition": "Clear", "high": 33, "low": 24, "rain": "10%"},
                {"day": "Sun", "condition": "Light breeze", "high": 32, "low": 24, "rain": "15%"},
                {"day": "Mon", "condition": "Humid", "high": 30, "low": 23, "rain": "40%"},
            ],
        ),
        WeatherSnapshot(
            location="Karimnagar, India",
            date_label="Tuesday, 18 June",
            temp_c=29,
            feels_like_c=31,
            high_c=33,
            low_c=25,
            condition="Partly cloudy",
            humidity_pct=61,
            wind_kmh=14,
            wind_dir="From south",
            rain_chance_pct=25,
            rain_mm="0.8 mm expected",
            uv_index="7 High",
            uv_note="Protection advised",
            sunrise="5:39 AM",
            sunset="6:49 PM",
            farming_score=84,
            condition_rating="Good conditions",
            advisory_title="Complete cotton foliar scouting before dusk",
            advisory_body="Moderate humidity favors early evening monitoring; avoid spraying during midday peak heat.",
            hourly=[
                {"time": "Now", "temp": "29°", "rain": "10%", "icon": "spark"},
                {"time": "11 AM", "temp": "30°", "rain": "10%", "icon": "spark"},
                {"time": "12 PM", "temp": "31°", "rain": "15%", "icon": "spark"},
                {"time": "1 PM", "temp": "32°", "rain": "15%", "icon": "spark"},
                {"time": "2 PM", "temp": "33°", "rain": "20%", "icon": "cloud"},
                {"time": "3 PM", "temp": "32°", "rain": "20%", "icon": "cloud"},
                {"time": "4 PM", "temp": "31°", "rain": "25%", "icon": "cloud"},
                {"time": "5 PM", "temp": "30°", "rain": "25%", "icon": "cloud"},
            ],
            forecast_7d=[
                {"day": "Tue", "condition": "Partly cloudy", "high": 33, "low": 25, "rain": "25%"},
                {"day": "Wed", "condition": "Rain showers", "high": 29, "low": 23, "rain": "80%"},
                {"day": "Thu", "condition": "Cloudy", "high": 29, "low": 23, "rain": "40%"},
                {"day": "Fri", "condition": "Sunny", "high": 32, "low": 24, "rain": "10%"},
                {"day": "Sat", "condition": "Clear", "high": 33, "low": 24, "rain": "10%"},
                {"day": "Sun", "condition": "Sunny", "high": 33, "low": 25, "rain": "15%"},
                {"day": "Mon", "condition": "Breezy", "high": 31, "low": 24, "rain": "30%"},
            ],
        ),
    ])

    # 8. Market prices & alerts
    db.add_all([
        MarketPrice(
            country="India", currency_code="INR", currency_symbol="₹",
            crop_name="Basmati Rice", market_name="Warangal APMC", distance_km=12,
            price_per_quintal=3240, change_pct=4.2,
            trend_series=[2910, 2945, 2930, 3020, 3010, 3110, 3090, 3170, 3165, 3240],
        ),
        MarketPrice(
            country="India", currency_code="INR", currency_symbol="₹",
            crop_name="Soybean", market_name="Nizamabad APMC", distance_km=68,
            price_per_quintal=4780, change_pct=3.7,
            trend_series=[4480, 4510, 4540, 4600, 4610, 4660, 4700, 4730, 4755, 4780],
        ),
        MarketPrice(
            country="India", currency_code="INR", currency_symbol="₹",
            crop_name="Cotton", market_name="Karimnagar Market", distance_km=42,
            price_per_quintal=7180, change_pct=1.8,
            trend_series=[6950, 6980, 7010, 7000, 7040, 7090, 7110, 7135, 7150, 7180],
        ),
        MarketPrice(
            country="India", currency_code="INR", currency_symbol="₹",
            crop_name="Maize", market_name="Jangaon APMC", distance_km=36,
            price_per_quintal=2120, change_pct=-0.6,
            trend_series=[2160, 2155, 2145, 2150, 2140, 2138, 2130, 2128, 2124, 2120],
        ),
    ])
    db.add_all([
        PriceAlert(user_id=arjun.id, crop_name="Basmati Rice", market_name="Warangal APMC", target_price=3200, direction="above", triggered=True),
        PriceAlert(user_id=arjun.id, crop_name="Cotton", market_name="Karimnagar Market", target_price=7150, direction="above", triggered=True),
    ])

    # 9. AI Conversations
    conv1 = AiConversation(user_id=arjun.id, title="Irrigation timing", bucket="TODAY", language="English")
    conv2 = AiConversation(user_id=arjun.id, title="Cotton leaf issue", bucket="TODAY", language="English")
    conv3 = AiConversation(user_id=arjun.id, title="Rice fertilizer plan", bucket="TODAY", language="English")
    conv4 = AiConversation(user_id=arjun.id, title="Monsoon crop planning", bucket="PREVIOUS", language="English")
    conv5 = AiConversation(user_id=arjun.id, title="Soil pH guidance", bucket="PREVIOUS", language="English")
    db.add_all([conv1, conv2, conv3, conv4, conv5])
    await db.flush()

    db.add_all([
        AiMessage(conversation_id=conv1.id, role="assistant", content="Good morning, Arjun. How can I help with your farm today?"),
        AiMessage(conversation_id=conv2.id, role="user", content="My cotton leaves are curling upward near the edges. What should I check?"),
        AiMessage(conversation_id=conv2.id, role="assistant", content="Upward leaf curl with vein yellowing often indicates Cotton leaf curl virus transmitted by whiteflies. Check leaf undersides and remove heavily affected plants early."),
        AiMessage(conversation_id=conv3.id, role="user", content="When should I apply the next fertilizer dose for Basmati Rice?"),
        AiMessage(conversation_id=conv3.id, role="assistant", content="Rain is expected tomorrow evening. Postpone top-dressing until Thursday morning so nutrients stay in the root zone."),
        AiMessage(conversation_id=conv4.id, role="assistant", content="Monsoon variability favors short-duration pulses alongside Basmati Rice to balance water demand."),
        AiMessage(conversation_id=conv5.id, role="assistant", content="Your North Field soil pH is 6.8 (optimal). Focus on adding 18–22 kg/ha potassium before the next irrigation."),
    ])

    # 10. Calendar Activities (June 2026)
    db.add_all([
        CalendarActivity(user_id=arjun.id, crop_id=basmati.id, title="Irrigation", category="irrigate", field_name="North Field", activity_date="2026-06-05", activity_time="6:00 AM", status="completed"),
        CalendarActivity(user_id=arjun.id, crop_id=basmati.id, title="Fertilizer", category="fertilize", field_name="North Field", activity_date="2026-06-12", activity_time="7:30 AM", status="completed"),
        CalendarActivity(user_id=arjun.id, crop_id=basmati.id, title="Irrigate · 5:30 PM", category="irrigate", field_name="North Field", activity_date="2026-06-18", activity_time="5:30 PM", status="planned"),
        CalendarActivity(user_id=arjun.id, crop_id=cotton.id, title="Crop scan", category="scan-event", field_name="South Block", activity_date="2026-06-18", activity_time="6:15 PM", status="planned"),
        CalendarActivity(user_id=arjun.id, crop_id=basmati.id, title="Review market prices", category="harvest", field_name="Warangal APMC", activity_date="2026-06-18", activity_time="7:00 PM", status="planned"),
        CalendarActivity(user_id=arjun.id, crop_id=basmati.id, title="Rice harvest", category="harvest", field_name="North Field", activity_date="2026-06-26", activity_time="6:30 AM", status="planned"),
    ])

    # 11. Community Groups & Posts
    db.add_all([
        CommunityGroup(name="Telangana Rice Growers", members_label="12k members", category="Rice", description="Regional paddy agronomy, monsoon planning, and APMC price updates."),
        CommunityGroup(name="Organic Farming India", members_label="20k members", category="Organic", description="Bio-inputs, composting, and zero-residue pest management."),
        CommunityGroup(name="Global Cotton Network", members_label="28k members", category="Cotton", description="Drip irrigation, whitefly management, and lint quality benchmarks."),
    ])
    post1 = CommunityPost(
        user_id=amara.id,
        author_name="Sita Mendez",
        author_initials="SM",
        avatar_variant=0,
        group_name="Cotton Growers",
        time_label="2h",
        content="Has anyone tried drip irrigation with this cotton variety? We reduced water use by almost 30% this season.",
        image_variant=0,
        likes_count=124,
        comments_count=1,
        liked_by=[],
    )
    post2 = CommunityPost(
        user_id=carlos.id,
        author_name="Joseph Kamau",
        author_initials="JK",
        avatar_variant=1,
        group_name="Maize Farmers Kenya",
        time_label="5h",
        content="Sharing today’s field progress after following Mitra’s nitrogen recommendation. The crop response has been excellent.",
        image_variant=1,
        likes_count=89,
        comments_count=1,
        liked_by=[],
    )
    db.add_all([post1, post2])
    await db.flush()

    db.add_all([
        CommunityComment(post_id=post1.id, user_id=arjun.id, author_name="Arjun Reddy", content="Yes! Drip fertigation in South Block cut our pump hours by 25% too."),
        CommunityComment(post_id=post2.id, user_id=arjun.id, author_name="Arjun Reddy", content="Great stand uniformity, Joseph!"),
    ])

    # 12. Knowledge Articles (also powers Admin Content Management)
    db.add_all([
        KnowledgeArticle(
            title="How to prepare paddy for monsoon variability",
            category="Climate-smart farming",
            read_time="8 min read",
            author="Dr. Maya Rao",
            content_type="Article",
            summary="Practical bund management, alternate wetting and drying (AWD), and drainage planning for unpredictable rain.",
            body="Maintain 3–5 cm standing water during flowering, ensure field bunds have overflow outlets, and delay nitrogen top-dressing ahead of heavy rain.",
            status="Published",
            updated_label="Today",
        ),
        KnowledgeArticle(
            title="Integrated pest management for cotton",
            category="Crop protection",
            read_time="12 min read",
            author="Expert team",
            content_type="Crop guide",
            summary="Yellow sticky traps, neem oil schedules, and threshold-based whitefly control to prevent leaf curl virus.",
            body="Install 10 yellow sticky traps per hectare at vegetative stage and inspect 20 random plants weekly before applying targeted sprays.",
            status="Published",
            updated_label="Yesterday",
        ),
        KnowledgeArticle(
            title="Understanding your soil test report",
            category="Soil health",
            read_time="6 min read",
            author="Jin Park",
            content_type="Tutorial",
            summary="How to interpret pH, organic carbon, and available N-P-K numbers for tailored fertilizer doses.",
            body="A balanced loamy soil targets pH 6.0–7.5 and 45–80 mg/kg NPK. Address limiting micronutrients first to unlock yield.",
            status="Published",
            updated_label="16 Jun",
        ),
        KnowledgeArticle(
            title="Soil health fundamentals (v2 draft)",
            category="Soil health",
            read_time="10 min read",
            author="Jin Park",
            content_type="Tutorial",
            summary="Upcoming visual guide to soil sampling grids.",
            body="Draft guide awaiting agronomy peer sign-off.",
            status="Draft",
            updated_label="16 Jun",
        ),
        KnowledgeArticle(
            title="Community report #281",
            category="Moderation",
            read_time="2 min review",
            author="System",
            content_type="Moderation",
            summary="Flagged pesticide dosage claim in regional discussion thread.",
            body="Requires agronomist verification before keeping post live.",
            status="Review",
            updated_label="Today",
        ),
    ])

    # 13. Government Schemes & Applications
    scheme1 = GovernmentScheme(
        title="PM-KISAN Income Support",
        provider="Government of India",
        category="Direct income assistance",
        benefit_summary="₹6,000/year in 3 installments",
        eligibility_note="Small and marginal landholding farmer families with verified Aadhaar-linked bank accounts.",
        deadline_label="Open year-round",
        status="Active",
    )
    scheme2 = GovernmentScheme(
        title="Pradhan Mantri Fasal Bima Yojana",
        provider="Crop insurance · Up to 90% premium subsidy",
        category="Crop insurance",
        benefit_summary="Up to ₹1.2L coverage per season",
        eligibility_note="Kharif paddy, cotton, and maize growers in notified Telangana districts.",
        deadline_label="Closing in 6 days",
        status="Attention",
    )
    scheme3 = GovernmentScheme(
        title="Agriculture Infrastructure Fund",
        provider="Low-interest financing · Applications open",
        category="Infrastructure loan",
        benefit_summary="3% interest subvention up to ₹2 Cr",
        eligibility_note="Individual farmers, FPOs, and agri-entrepreneurs building storage or drip systems.",
        deadline_label="Applications open",
        status="Active",
    )
    db.add_all([scheme1, scheme2, scheme3])
    await db.flush()

    db.add_all([
        SchemeApplication(user_id=arjun.id, scheme_id=scheme1.id, status="Approved"),
        SchemeApplication(user_id=arjun.id, scheme_id=scheme2.id, status="Approved"),
        SchemeApplication(user_id=arjun.id, scheme_id=scheme3.id, status="Under review"),
    ])

    # 14. Notifications
    db.add_all([
        Notification(
            user_id=arjun.id,
            title="Heavy rainfall expected tomorrow",
            category="Weather alert",
            message="Warangal district forecast shows 75% chance of evening showers. Postpone North Field fertilizer application until Thursday.",
            priority="high",
            time_label="12 minutes ago",
            is_read=False,
        ),
        Notification(
            user_id=arjun.id,
            title="Cotton scan follow-up reminder",
            category="Crop health",
            message="Scheduled 6:15 PM follow-up leaf scan for South Block Cotton after whitefly check.",
            priority="high",
            time_label="2 hours ago",
            is_read=False,
        ),
        Notification(
            user_id=arjun.id,
            title="Basmati rice price up 4.2%",
            category="Market update",
            message="Warangal APMC modal price reached ₹3,240/q, crossing your ₹3,200/q alert threshold.",
            priority="normal",
            time_label="Today",
            is_read=False,
        ),
    ])

    await db.commit()
