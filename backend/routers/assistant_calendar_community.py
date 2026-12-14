from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from agronomy import generate_mitra_reply
from auth import get_current_user
from database import get_db
from models import (
    AiConversation,
    AiMessage,
    CalendarActivity,
    CommunityComment,
    CommunityGroup,
    CommunityPost,
    ContactMessage,
    Crop,
    GovernmentScheme,
    KnowledgeArticle,
    MarketPrice,
    Notification,
    SchemeApplication,
    SoilSample,
    User,
    WeatherSnapshot,
)
from schemas import (
    ActivityCreate,
    ActivityUpdate,
    ChatMessageCreate,
    CommentCreate,
    ContactCreate,
    ConversationCreate,
    PostCreate,
)

router = APIRouter(prefix="/api/v1", tags=["assistant-calendar-community"])


# --- AI ASSISTANT ---

def serialize_conv(conv: AiConversation) -> dict:
    return {
        "id": conv.id,
        "title": conv.title,
        "bucket": conv.bucket,
        "language": conv.language,
        "messages": [
            {"id": m.id, "role": m.role, "content": m.content}
            for m in (conv.messages or [])
        ],
    }


@router.get("/assistant/conversations")
async def list_conversations(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(AiConversation)
        .options(selectinload(AiConversation.messages))
        .where(AiConversation.user_id == current_user.id)
        .order_by(AiConversation.id)
    )
    return {"conversations": [serialize_conv(c) for c in res.scalars().all()]}


@router.post("/assistant/conversations", status_code=status.HTTP_201_CREATED)
async def create_conversation(
    payload: ConversationCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    first_name = current_user.full_name.split()[0]
    conv = AiConversation(
        user_id=current_user.id,
        title=payload.title.strip() or "New farm advisory",
        bucket="TODAY",
        language=payload.language,
    )
    db.add(conv)
    await db.flush()
    welcome = AiMessage(
        conversation_id=conv.id,
        role="assistant",
        content=f"Good morning, {first_name}. How can I help with your farm today?",
    )
    db.add(welcome)
    await db.commit()

    res = await db.execute(
        select(AiConversation)
        .options(selectinload(AiConversation.messages))
        .where(AiConversation.id == conv.id)
    )
    return {"conversation": serialize_conv(res.scalar_one())}


@router.post("/assistant/conversations/{conv_id}/messages")
async def send_chat_message(
    conv_id: int,
    payload: ChatMessageCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(AiConversation)
        .options(selectinload(AiConversation.messages))
        .where(AiConversation.id == conv_id, AiConversation.user_id == current_user.id)
    )
    conv = res.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    user_msg = AiMessage(conversation_id=conv.id, role="user", content=payload.content.strip())
    db.add(user_msg)

    # Fetch live farm context for grounded reply
    crops = (await db.execute(select(Crop).where(Crop.user_id == current_user.id))).scalars().all()
    weather = (await db.execute(select(WeatherSnapshot).limit(1))).scalar_one_or_none()
    soil = (
        await db.execute(
            select(SoilSample).where(SoilSample.user_id == current_user.id).order_by(SoilSample.id.desc()).limit(1)
        )
    ).scalar_one_or_none()
    markets = (await db.execute(select(MarketPrice))).scalars().all()

    reply_text = generate_mitra_reply(
        payload.content,
        current_user.full_name,
        crops,
        weather,
        soil,
        markets,
    )
    ai_msg = AiMessage(conversation_id=conv.id, role="assistant", content=reply_text)
    db.add(ai_msg)

    if conv.title == "New farm advisory":
        conv.title = payload.content.strip()[:42]

    await db.commit()

    updated = await db.execute(
        select(AiConversation)
        .options(selectinload(AiConversation.messages))
        .where(AiConversation.id == conv.id)
        .execution_options(populate_existing=True)
    )
    return {"conversation": serialize_conv(updated.scalar_one())}


# --- FARMING CALENDAR ---

def serialize_activity(a: CalendarActivity) -> dict:
    return {
        "id": a.id,
        "crop_id": a.crop_id,
        "title": a.title,
        "category": a.category,
        "field_name": a.field_name,
        "activity_date": a.activity_date,
        "activity_time": a.activity_time,
        "status": a.status,
        "notes": a.notes,
    }


@router.get("/calendar/activities")
async def list_activities(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(CalendarActivity)
        .where(CalendarActivity.user_id == current_user.id)
        .order_by(CalendarActivity.activity_date, CalendarActivity.id)
    )
    return {"activities": [serialize_activity(a) for a in res.scalars().all()]}


@router.post("/calendar/activities", status_code=status.HTTP_201_CREATED)
async def create_activity(
    payload: ActivityCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    act = CalendarActivity(
        user_id=current_user.id,
        crop_id=payload.crop_id,
        title=payload.title.strip(),
        category=payload.category,
        field_name=payload.field_name,
        activity_date=payload.activity_date,
        activity_time=payload.activity_time,
        notes=payload.notes,
        status="planned",
    )
    db.add(act)
    await db.commit()
    await db.refresh(act)
    return {"activity": serialize_activity(act)}


@router.patch("/calendar/activities/{activity_id}")
async def update_activity(
    activity_id: int,
    payload: ActivityUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(CalendarActivity).where(
            CalendarActivity.id == activity_id,
            CalendarActivity.user_id == current_user.id,
        )
    )
    act = res.scalar_one_or_none()
    if not act:
        raise HTTPException(status_code=404, detail="Activity not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(act, k, v)
    await db.commit()
    await db.refresh(act)
    return {"activity": serialize_activity(act)}


@router.delete("/calendar/activities/{activity_id}")
async def delete_activity(
    activity_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(CalendarActivity).where(
            CalendarActivity.id == activity_id,
            CalendarActivity.user_id == current_user.id,
        )
    )
    act = res.scalar_one_or_none()
    if not act:
        raise HTTPException(status_code=404, detail="Activity not found")
    await db.delete(act)
    await db.commit()
    return {"deleted": True}


# --- COMMUNITY ---

def serialize_post(p: CommunityPost, current_user_id: int) -> dict:
    liked_by = p.liked_by or []
    return {
        "id": p.id,
        "author_name": p.author_name,
        "author_initials": p.author_initials,
        "avatar_variant": p.avatar_variant,
        "group_name": p.group_name,
        "time_label": p.time_label,
        "content": p.content,
        "image_variant": p.image_variant,
        "likes_count": p.likes_count,
        "comments_count": len(p.comments) if p.comments is not None else p.comments_count,
        "liked": current_user_id in liked_by,
        "comments": [
            {
                "id": c.id,
                "author_name": c.author_name,
                "content": c.content,
            }
            for c in (p.comments or [])
        ],
    }


@router.get("/community")
async def get_community(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    posts_res = await db.execute(
        select(CommunityPost)
        .options(selectinload(CommunityPost.comments))
        .order_by(CommunityPost.id.desc())
    )
    groups_res = await db.execute(select(CommunityGroup).order_by(CommunityGroup.id))
    return {
        "posts": [serialize_post(p, current_user.id) for p in posts_res.scalars().all()],
        "groups": [
            {
                "id": g.id,
                "name": g.name,
                "members_label": g.members_label,
                "category": g.category,
            }
            for g in groups_res.scalars().all()
        ],
    }


@router.post("/community/posts", status_code=status.HTTP_201_CREATED)
async def create_post(
    payload: PostCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    initials = "".join(part[0].upper() for part in current_user.full_name.split()[:2]) or "AR"
    post = CommunityPost(
        user_id=current_user.id,
        author_name=current_user.full_name,
        author_initials=initials,
        avatar_variant=0,
        group_name=payload.group_name,
        time_label="Just now",
        content=payload.content.strip(),
        image_variant=0,
        likes_count=0,
        comments_count=0,
        liked_by=[],
    )
    db.add(post)
    current_user.community_points += 5
    await db.commit()

    res = await db.execute(
        select(CommunityPost).options(selectinload(CommunityPost.comments)).where(CommunityPost.id == post.id)
    )
    return {"post": serialize_post(res.scalar_one(), current_user.id)}


@router.post("/community/posts/{post_id}/like")
async def toggle_like(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(CommunityPost).options(selectinload(CommunityPost.comments)).where(CommunityPost.id == post_id)
    )
    post = res.scalar_one_or_none()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    liked_by = list(post.liked_by or [])
    if current_user.id in liked_by:
        liked_by.remove(current_user.id)
        post.likes_count = max(0, post.likes_count - 1)
    else:
        liked_by.append(current_user.id)
        post.likes_count += 1
    post.liked_by = liked_by
    await db.commit()
    await db.refresh(post)
    return {"post": serialize_post(post, current_user.id)}


@router.post("/community/posts/{post_id}/comments", status_code=status.HTTP_201_CREATED)
async def add_comment(
    post_id: int,
    payload: CommentCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(select(CommunityPost).where(CommunityPost.id == post_id))
    post = res.scalar_one_or_none()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    comment = CommunityComment(
        post_id=post.id,
        user_id=current_user.id,
        author_name=current_user.full_name,
        content=payload.content.strip(),
    )
    db.add(comment)
    post.comments_count += 1
    current_user.community_points += 2
    await db.commit()

    updated = await db.execute(
        select(CommunityPost)
        .options(selectinload(CommunityPost.comments))
        .where(CommunityPost.id == post_id)
        .execution_options(populate_existing=True)
    )
    return {"post": serialize_post(updated.scalar_one(), current_user.id)}


# --- KNOWLEDGE, SCHEMES, NOTIFICATIONS, CONTACT ---

@router.get("/knowledge")
async def list_knowledge(q: str = "", category: str = "", db: AsyncSession = Depends(get_db)):
    res = await db.execute(
        select(KnowledgeArticle)
        .where(KnowledgeArticle.status == "Published")
        .order_by(KnowledgeArticle.id)
    )
    articles = res.scalars().all()
    if q:
        ql = q.lower()
        articles = [a for a in articles if ql in a.title.lower() or ql in a.category.lower() or ql in a.summary.lower()]
    if category and category != "All":
        articles = [a for a in articles if a.category.lower() == category.lower()]
    return {
        "articles": [
            {
                "id": a.id,
                "title": a.title,
                "category": a.category,
                "read_time": a.read_time,
                "author": a.author,
                "content_type": a.content_type,
                "summary": a.summary,
                "body": a.body,
                "status": a.status,
            }
            for a in articles
        ]
    }


@router.get("/schemes")
async def list_schemes(
    q: str = "",
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    schemes_res = await db.execute(select(GovernmentScheme).order_by(GovernmentScheme.id))
    schemes = schemes_res.scalars().all()
    apps_res = await db.execute(select(SchemeApplication).where(SchemeApplication.user_id == current_user.id))
    apps = {a.scheme_id: a.status for a in apps_res.scalars().all()}

    if q:
        ql = q.lower()
        schemes = [s for s in schemes if ql in s.title.lower() or ql in s.provider.lower() or ql in s.category.lower()]

    return {
        "applications_count": len(apps),
        "approved_count": sum(1 for v in apps.values() if v == "Approved"),
        "schemes": [
            {
                "id": s.id,
                "title": s.title,
                "provider": s.provider,
                "category": s.category,
                "benefit_summary": s.benefit_summary,
                "eligibility_note": s.eligibility_note,
                "deadline_label": s.deadline_label,
                "status": s.status,
                "application_status": apps.get(s.id),
            }
            for s in schemes
        ],
    }


@router.post("/schemes/{scheme_id}/apply", status_code=status.HTTP_201_CREATED)
async def apply_scheme(
    scheme_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    existing = await db.execute(
        select(SchemeApplication).where(
            SchemeApplication.user_id == current_user.id,
            SchemeApplication.scheme_id == scheme_id,
        )
    )
    app_row = existing.scalar_one_or_none()
    if not app_row:
        app_row = SchemeApplication(user_id=current_user.id, scheme_id=scheme_id, status="Submitted")
        db.add(app_row)
        await db.commit()
    return {"scheme_id": scheme_id, "application_status": app_row.status}


@router.get("/notifications")
async def list_notifications(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(Notification)
        .where(Notification.user_id == current_user.id)
        .order_by(Notification.id.desc())
    )
    items = res.scalars().all()
    return {
        "unread_count": sum(1 for n in items if not n.is_read),
        "notifications": [
            {
                "id": n.id,
                "title": n.title,
                "category": n.category,
                "message": n.message,
                "priority": n.priority,
                "time_label": n.time_label,
                "is_read": n.is_read,
            }
            for n in items
        ],
    }


@router.patch("/notifications/{notif_id}/read")
async def mark_notification_read(
    notif_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(Notification).where(Notification.id == notif_id, Notification.user_id == current_user.id)
    )
    notif = res.scalar_one_or_none()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
    notif.is_read = True
    await db.commit()
    return {"id": notif.id, "is_read": True}


@router.post("/notifications/read-all")
async def mark_all_read(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(select(Notification).where(Notification.user_id == current_user.id))
    for n in res.scalars().all():
        n.is_read = True
    await db.commit()
    return {"ok": True}


@router.post("/contact", status_code=status.HTTP_201_CREATED)
async def submit_contact(payload: ContactCreate, db: AsyncSession = Depends(get_db)):
    msg = ContactMessage(
        first_name=payload.first_name.strip(),
        last_name=payload.last_name.strip(),
        email=payload.email.strip(),
        contact_type=payload.contact_type,
        message=payload.message.strip(),
    )
    db.add(msg)
    await db.commit()
    await db.refresh(msg)
    return {
        "id": msg.id,
        "status": "received",
        "message": "Thank you! Your inquiry has been recorded and our agronomy team will follow up shortly.",
    }
