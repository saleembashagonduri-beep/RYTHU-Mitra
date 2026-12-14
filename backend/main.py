import asyncio
import os
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from database import AsyncSessionLocal, BASE_DIR, init_db
from routers import (
    admin_router,
    assistant_calendar_community,
    auth_router,
    dashboard_farms,
    diagnostics_weather_markets,
)
from seed import seed_database

_db_ready = False
_db_lock = asyncio.Lock()


async def ensure_initialized():
    global _db_ready
    if _db_ready:
        return
    async with _db_lock:
        if _db_ready:
            return
        await init_db()
        async with AsyncSessionLocal() as session:
            await seed_database(session)
        _db_ready = True


@asynccontextmanager
async def lifespan(app: FastAPI):
    await ensure_initialized()
    yield


app = FastAPI(
    title="Rythu Mitra Platform API",
    version="1.0.0",
    description="Backend API and SQLite/PostgreSQL persistence layer for the Rythu Mitra agriculture intelligence platform.",
    lifespan=lifespan,
)


@app.middleware("http")
async def ensure_db_middleware(request: Request, call_next):
    if not _db_ready and request.url.path.startswith("/api/"):
        await ensure_initialized()
    return await call_next(request)


extra_origins = [o.strip() for o in os.getenv("FRONTEND_ORIGINS", "").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        *extra_origins,
    ],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

uploads_dir = Path("/tmp/uploads") if os.getenv("VERCEL") else (Path(BASE_DIR) / "uploads")
uploads_dir.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(uploads_dir)), name="uploads")

app.include_router(auth_router.router)
app.include_router(dashboard_farms.router)
app.include_router(diagnostics_weather_markets.router)
app.include_router(assistant_calendar_community.router)
app.include_router(admin_router.router)


@app.get("/api/v1/health")
async def health_check():
    return {"status": "ok", "service": "rythu-mitra-api"}


# Serve built production frontend locally (Vercel CDN handles static files in cloud deployments)
frontend_dist = Path(BASE_DIR).parent / "frontend" / "dist"
if not os.getenv("VERCEL") and frontend_dist.exists():
    assets_dir = frontend_dist / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="frontend-assets")

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        if full_path.startswith("api/") or full_path.startswith("uploads/"):
            raise HTTPException(status_code=404, detail="Not found")
        candidate = frontend_dist / full_path
        if full_path and candidate.is_file():
            return FileResponse(candidate)
        return FileResponse(frontend_dist / "index.html")
