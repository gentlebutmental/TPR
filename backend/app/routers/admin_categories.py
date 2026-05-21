from fastapi import APIRouter

from app.db import get_db
from app.services import categories as category_service

router = APIRouter(prefix="/api/admin", tags=["admin-categories"])


@router.get("/categories")
async def list_categories():
    db = get_db()
    data = await category_service.list_admin(db)
    return {"data": data}
