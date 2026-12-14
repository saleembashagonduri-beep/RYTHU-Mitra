# Rythu Mitra Platform

AI-powered global agriculture intelligence platform built with **React 19 + TypeScript + Vite + Tailwind CSS v4** on the frontend and **FastAPI + SQLAlchemy 2.0 + SQLite / PostgreSQL** on the backend.

## Project Structure

- `frontend/` — Recreated Rythu Mitra web application (public marketing site, auth & 8-step onboarding, 12-module farmer workspace, and 4-module admin portal)
- `backend/` — FastAPI REST API (`/api/v1/*`), SQLAlchemy models (`models.py`), seed data (`seed.py`), agronomy engine (`agronomy.py`), and `pytest` API test suite (`tests/test_api.py`)
- `backend/supabase_export.sql` — PostgreSQL schema + seed export ready to run in the Supabase SQL Editor
- `start_localhost.ps1` — PowerShell script to launch both backend (`http://localhost:8000`) and frontend (`http://localhost:5173`) together

## Running Locally

### Quick Start (Windows)
```powershell
.\start_localhost.ps1
```

### Manual Start

**Backend (`http://localhost:8000`)**
```powershell
cd backend
uv venv --python 3.12 .venv
uv pip install -p .venv\Scripts\python.exe -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --host 0.0.0.0 --port 8000
```

**Frontend (`http://localhost:5173`)**
```powershell
cd frontend
npm install
npm run dev
```

### Tests
```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

## Supabase Migration

1. Open your Supabase project's **SQL Editor**.
2. Run [backend/supabase_export.sql](backend/supabase_export.sql) to create all 20 PostgreSQL tables and seed data.
3. Configure `DATABASE_URL` in `backend/.env` using [backend/.env.example](backend/.env.example).
