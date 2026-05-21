from typing import Any

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.db import get_db
from app.services.articles import _now

router = APIRouter(prefix="/api/admin", tags=["admin-site-settings"])


class SiteSettingsBody(BaseModel):
    siteName: str
    titleByLang: dict[str, str]
    taglineByLang: dict[str, str]
    contact: dict[str, Any]
    social: dict[str, str]
    seo: dict[str, Any]

    model_config = {"extra": "allow"}


@router.get("/site-settings")
async def get_site_settings():
    db = get_db()
    doc = await db.site_settings.find_one({"_id": "singleton"})
    if not doc:
        raise HTTPException(status_code=404, detail="Site settings not found")
    doc.pop("_id", None)
    return doc


@router.put("/site-settings")
async def put_site_settings(body: SiteSettingsBody):
    db = get_db()
    payload = body.model_dump()
    payload["_id"] = "singleton"
    payload["updatedAt"] = _now()
    await db.site_settings.replace_one({"_id": "singleton"}, payload, upsert=True)
    out = dict(payload)
    out.pop("_id", None)
    return out
