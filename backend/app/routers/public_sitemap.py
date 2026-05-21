from fastapi import APIRouter

from app.db import get_db
from app.services import articles as article_service

router = APIRouter(prefix="/api/public", tags=["public-sitemap"])


@router.get("/sitemap-data")
async def sitemap_data():
    db = get_db()
    return await article_service.sitemap_data(db)
