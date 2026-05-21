from fastapi import APIRouter, Query

from app.db import get_db
from app.services import categories as category_service

router = APIRouter(prefix="/api/public", tags=["public-categories"])


@router.get("/categories")
async def list_categories(lang: str = Query(..., pattern="^(ne|en)$")):
    db = get_db()
    data = await category_service.list_public(db, lang)
    return {"data": data}
