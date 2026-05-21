from fastapi import APIRouter, HTTPException

from app.db import get_db

router = APIRouter(prefix="/api/public", tags=["public-site-settings"])


@router.get("/site-settings")
async def get_site_settings():
    db = get_db()
    doc = await db.site_settings.find_one({"_id": "singleton"})
    if not doc:
        raise HTTPException(status_code=404, detail="Site settings not found")
    doc.pop("_id", None)
    return doc
