from fastapi import APIRouter

from app.config import settings
from app.db import ping_db

router = APIRouter(tags=["health"])


@router.get("/api/health")
async def health():
    db_ok = await ping_db()
    return {
        "ok": True,
        "db": "up" if db_ok else "down",
        "version": settings.app_version,
    }
