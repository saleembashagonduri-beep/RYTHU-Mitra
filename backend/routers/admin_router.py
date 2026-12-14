import csv
import io

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from auth import hash_password
from database import get_db
from models import DiseaseScan, Farm, KnowledgeArticle, User
from schemas import AdminContentCreate, AdminContentUpdate, AdminUserCreate, AdminUserStatusUpdate

router = APIRouter(prefix="/api/v1/admin", tags=["admin"])


@router.get("/overview")
async def admin_overview(db: AsyncSession = Depends(get_db)):
    user_count = (await db.execute(select(func.count(User.id)))).scalar() or 0
    farm_count = (await db.execute(select(func.count(Farm.id)))).scalar() or 0
    scan_count = (await db.execute(select(func.count(DiseaseScan.id)))).scalar() or 0

    return {
        "kpis": {
            "total_farmers": "2.4M",
            "local_users": user_count,
            "active_today": "684k",
            "countries": "42",
            "farms_managed": "3.8M",
            "local_farms": farm_count,
            "local_scans": scan_count,
        },
        "system_health": [
            {"service": "API services", "uptime": "99.99%"},
            {"service": "AI inference", "uptime": "99.96%"},
            {"service": "Weather data", "uptime": "99.98%"},
            {"service": "Market feeds", "uptime": "99.91%"},
        ],
    }


@router.get("/users")
async def admin_list_users(q: str = "", status_filter: str = "", db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(User).order_by(User.id))
    users = res.scalars().all()
    if q:
        ql = q.lower()
        users = [u for u in users if ql in u.full_name.lower() or ql in u.country.lower() or ql in u.role.lower()]
    if status_filter and status_filter != "All":
        users = [u for u in users if u.status.lower() == status_filter.lower()]
    return {
        "users": [
            {
                "id": u.id,
                "full_name": u.full_name,
                "email": u.email,
                "country": u.country,
                "role": u.role,
                "joined_label": u.joined_label,
                "status": u.status,
            }
            for u in users
        ]
    }


@router.post("/users", status_code=status.HTTP_201_CREATED)
async def admin_create_user(payload: AdminUserCreate, db: AsyncSession = Depends(get_db)):
    email = payload.email.strip().lower()
    existing = await db.execute(select(User).where(User.email == email))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(
        full_name=payload.full_name.strip(),
        email=email,
        password_hash=hash_password("rythumitra123"),
        country=payload.country,
        role=payload.role,
        status=payload.status,
        joined_label="18 Jun 2026",
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return {
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "country": user.country,
            "role": user.role,
            "joined_label": user.joined_label,
            "status": user.status,
        }
    }


@router.patch("/users/{user_id}")
async def admin_update_user(
    user_id: int,
    payload: AdminUserStatusUpdate,
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(select(User).where(User.id == user_id))
    user = res.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.status = payload.status
    if payload.role:
        user.role = payload.role
    await db.commit()
    return {"id": user.id, "status": user.status, "role": user.role}


@router.get("/content")
async def admin_list_content(q: str = "", status_filter: str = "", db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(KnowledgeArticle).order_by(KnowledgeArticle.id))
    items = res.scalars().all()
    if q:
        ql = q.lower()
        items = [c for c in items if ql in c.title.lower() or ql in c.author.lower() or ql in c.content_type.lower()]
    if status_filter and status_filter != "All":
        items = [c for c in items if c.status.lower() == status_filter.lower()]
    return {
        "content": [
            {
                "id": c.id,
                "title": c.title,
                "content_type": c.content_type,
                "author": c.author,
                "updated_label": c.updated_label,
                "status": c.status,
                "category": c.category,
                "summary": c.summary,
            }
            for c in items
        ]
    }


@router.post("/content", status_code=status.HTTP_201_CREATED)
async def admin_create_content(payload: AdminContentCreate, db: AsyncSession = Depends(get_db)):
    item = KnowledgeArticle(
        title=payload.title.strip(),
        content_type=payload.content_type,
        author=payload.author,
        category=payload.category,
        summary=payload.summary or "Published via Rythu Mitra editorial portal.",
        body=payload.body or payload.summary,
        status=payload.status,
        updated_label="Just now",
    )
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return {
        "item": {
            "id": item.id,
            "title": item.title,
            "content_type": item.content_type,
            "author": item.author,
            "updated_label": item.updated_label,
            "status": item.status,
        }
    }


@router.patch("/content/{content_id}")
async def admin_update_content(
    content_id: int,
    payload: AdminContentUpdate,
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(select(KnowledgeArticle).where(KnowledgeArticle.id == content_id))
    item = res.scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=404, detail="Content item not found")
    item.status = payload.status
    item.updated_label = "Just now"
    await db.commit()
    return {"id": item.id, "status": item.status}


@router.get("/analytics")
async def admin_analytics():
    return {
        "rows": [
            {"country": "India", "active_users": "1,284,620", "growth": "+14.2%", "ai_scans": "4.8M", "engagement": "78%"},
            {"country": "Brazil", "active_users": "286,410", "growth": "+18.7%", "ai_scans": "1.2M", "engagement": "72%"},
            {"country": "Kenya", "active_users": "194,820", "growth": "+22.4%", "ai_scans": "684K", "engagement": "81%"},
            {"country": "Indonesia", "active_users": "148,220", "growth": "+11.6%", "ai_scans": "542K", "engagement": "69%"},
        ]
    }


@router.get("/export")
async def admin_export_csv(db: AsyncSession = Depends(get_db)):
    users = (await db.execute(select(User).order_by(User.id))).scalars().all()
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["ID", "Name", "Email", "Country", "Role", "Status", "Joined"])
    for u in users:
        writer.writerow([u.id, u.full_name, u.email, u.country, u.role, u.status, u.joined_label])
    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=rythu-mitra-report.csv"},
    )
