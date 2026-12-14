import os
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

TEST_DB_FILE = BACKEND_DIR / "test_rythu_mitra.db"
os.environ["DATABASE_URL"] = f"sqlite+aiosqlite:///{TEST_DB_FILE.as_posix()}"

from main import app  # noqa: E402


@pytest.fixture(scope="module")
def client():
    if TEST_DB_FILE.exists():
        TEST_DB_FILE.unlink()
    with TestClient(app) as c:
        yield c
    if TEST_DB_FILE.exists():
        try:
            TEST_DB_FILE.unlink()
        except OSError:
            pass


def test_health_and_country_config(client: TestClient):
    r = client.get("/api/v1/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"

    cfg = client.get("/api/v1/config/country/IN")
    assert cfg.status_code == 200
    assert cfg.json()["currency_code"] == "INR"


def test_register_login_and_onboarding(client: TestClient):
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Lakshmi Devi",
            "email": "lakshmi@example.com",
            "phone": "+91 90000 11111",
            "country": "India",
            "password": "password123",
        },
    )
    assert reg.status_code == 201
    token = reg.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    onboard = client.put(
        "/api/v1/auth/onboarding",
        headers=headers,
        json={
            "country": "India",
            "state": "Telangana",
            "district": "Nalgonda",
            "farm_size_tier": "2–10 hectares",
            "farming_type": "Organic farming",
            "main_crops": ["Rice", "Pulses"],
            "preferred_language": "తెలుగు",
        },
    )
    assert onboard.status_code == 200
    assert onboard.json()["user"]["district"] == "Nalgonda"
    assert onboard.json()["user"]["onboarding_completed"] is True

    # Starter farm should have been created during onboarding
    farms = client.get("/api/v1/farms", headers=headers)
    assert farms.status_code == 200
    assert len(farms.json()["farms"]) == 1

    # Login check
    login = client.post(
        "/api/v1/auth/login",
        json={"email": "lakshmi@example.com", "password": "password123"},
    )
    assert login.status_code == 200
    assert login.json()["user"]["email"] == "lakshmi@example.com"


def test_seeded_dashboard_farms_and_crops(client: TestClient):
    dash = client.get("/api/v1/dashboard")
    assert dash.status_code == 200
    body = dash.json()
    assert body["greeting_name"] == "Arjun"
    assert body["kpis"]["farms_count"] == 3

    created_farm = client.post(
        "/api/v1/farms",
        json={"name": "East Orchard", "location": "Khammam", "area_ha": 5.2, "farming_type": "Organic farming"},
    )
    assert created_farm.status_code == 201
    assert created_farm.json()["farm"]["name"] == "East Orchard"

    created_crop = client.post(
        "/api/v1/crops",
        json={"name": "Turmeric", "field_name": "East Orchard", "area_ha": 2.4},
    )
    assert created_crop.status_code == 201
    crop_id = created_crop.json()["crop"]["id"]

    detail = client.get(f"/api/v1/crops/{crop_id}")
    assert detail.status_code == 200
    assert detail.json()["crop"]["name"] == "Turmeric"


def test_disease_scan_crop_specific_and_upload(client: TestClient):
    r_rice = client.post(
        "/api/v1/disease/analyze",
        data={"crop_type": "Rice"},
        files={"image": ("rice-leaf.jpg", b"fake-jpeg-bytes", "image/jpeg")},
    )
    assert r_rice.status_code == 201
    scan = r_rice.json()["scan"]
    assert "Rice" in scan["disease_name"]
    assert scan["image_filename"] == "rice-leaf.jpg"
    assert scan["image_url"].startswith("/uploads/")

    scans = client.get("/api/v1/disease/scans")
    assert scans.status_code == 200
    assert any(s["image_filename"] == "rice-leaf.jpg" for s in scans.json()["scans"])


def test_soil_weather_markets_and_assistant(client: TestClient):
    soil = client.post(
        "/api/v1/soil/samples",
        json={
            "field_name": "South Block",
            "soil_type": "Black cotton soil",
            "ph_level": 6.6,
            "nitrogen_mg_kg": 68,
            "phosphorus_mg_kg": 52,
            "potassium_mg_kg": 50,
            "moisture_pct": 42,
        },
    )
    assert soil.status_code == 201
    assert soil.json()["sample"]["overall_score"] >= 90

    weather = client.get("/api/v1/weather")
    assert weather.status_code == 200
    assert weather.json()["weather"]["temp_c"] == 28

    markets = client.get("/api/v1/markets?currency=USD")
    assert markets.status_code == 200
    assert markets.json()["currency_symbol"] == "$"

    convs = client.get("/api/v1/assistant/conversations")
    assert convs.status_code == 200
    conv_id = convs.json()["conversations"][0]["id"]
    msg = client.post(
        f"/api/v1/assistant/conversations/{conv_id}/messages",
        json={"content": "When should I irrigate?"},
    )
    assert msg.status_code == 200
    assert "5:30" in msg.json()["conversation"]["messages"][-1]["content"]


def test_calendar_community_schemes_contact_and_admin(client: TestClient):
    act = client.post(
        "/api/v1/calendar/activities",
        json={"title": "Neem spray", "category": "scan-event", "activity_date": "2026-06-20", "activity_time": "6:00 PM"},
    )
    assert act.status_code == 201

    post = client.post(
        "/api/v1/community/posts",
        json={"content": "Mulching helped hold moisture all week!", "group_name": "Telangana Rice Growers"},
    )
    assert post.status_code == 201
    post_id = post.json()["post"]["id"]
    liked = client.post(f"/api/v1/community/posts/{post_id}/like")
    assert liked.status_code == 200
    assert liked.json()["post"]["likes_count"] == 1

    contact = client.post(
        "/api/v1/contact",
        json={"first_name": "Ravi", "last_name": "Kumar", "email": "ravi@farm.in", "contact_type": "Farmer", "message": "Need soil kit info"},
    )
    assert contact.status_code == 201

    admin_users = client.get("/api/v1/admin/users")
    assert admin_users.status_code == 200
    assert len(admin_users.json()["users"]) >= 4

    export = client.get("/api/v1/admin/export")
    assert export.status_code == 200
    assert "Arjun Reddy" in export.text


def test_extended_endpoints_and_persistence(client: TestClient):
    # Profile update
    prof = client.put(
        "/api/v1/auth/profile",
        json={"district": "Hanamkonda", "preferred_language": "తెలుగు"},
    )
    assert prof.status_code == 200
    assert prof.json()["user"]["district"] == "Hanamkonda"

    # Soil report upload
    soil_up = client.post(
        "/api/v1/soil/upload",
        data={"field_name": "North Field"},
        files={"report": ("lab-report.pdf", b"%PDF-1.4 demo", "application/pdf")},
    )
    assert soil_up.status_code == 201
    assert soil_up.json()["sample"]["report_filename"] == "lab-report.pdf"

    # Market alert
    alert = client.post(
        "/api/v1/markets/alerts",
        json={"crop_name": "Basmati Rice", "target_price": 3500},
    )
    assert alert.status_code == 201

    # Scheme apply & notifications
    schemes = client.get("/api/v1/schemes")
    assert schemes.status_code == 200
    sid = schemes.json()["schemes"][0]["id"]
    applied = client.post(f"/api/v1/schemes/{sid}/apply")
    assert applied.status_code == 201

    notifs = client.get("/api/v1/notifications")
    assert notifs.status_code == 200
    if notifs.json()["notifications"]:
        nid = notifs.json()["notifications"][0]["id"]
        assert client.patch(f"/api/v1/notifications/{nid}/read").status_code == 200

    # Admin create user & content
    new_u = client.post(
        "/api/v1/admin/users",
        json={"full_name": "Priya Nair", "email": "priya@rythumitra.ag", "country": "India", "role": "Expert"},
    )
    assert new_u.status_code == 201

    new_c = client.post(
        "/api/v1/admin/content",
        json={"title": "Drip Fertigation Guide", "content_type": "Article", "author": "Dr. Maya Rao"},
    )
    assert new_c.status_code == 201
    cid = new_c.json()["item"]["id"]
    assert client.patch(f"/api/v1/admin/content/{cid}", json={"status": "Published"}).status_code == 200


def test_supabase_postgres_url_normalization():
    from database import normalize_database_url

    assert (
        normalize_database_url("postgres://user:pass@host:5432/postgres")
        == "postgresql+psycopg://user:pass@host:5432/postgres"
    )
    assert (
        normalize_database_url("postgresql://user:pass@host:5432/postgres?sslmode=require")
        == "postgresql+psycopg://user:pass@host:5432/postgres?sslmode=require"
    )
