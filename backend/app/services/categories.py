from typing import Any

from motor.motor_asyncio import AsyncIOMotorDatabase

from app.services.serializers import oid_str


def doc_to_admin_category(doc: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": oid_str(doc.get("_id") or doc.get("legacyId", "")),
        "slug": doc["slug"],
        "order": doc.get("order", 0),
        "labels": doc.get("labels", {}),
        "seoTitle": doc.get("seoTitle", {}),
        "seoDescription": doc.get("seoDescription", {}),
    }


def doc_to_public_category(doc: dict[str, Any], lang: str) -> dict[str, Any]:
    return {
        "slug": doc["slug"],
        "label": (doc.get("labels") or {}).get(lang, ""),
        "seoTitle": (doc.get("seoTitle") or {}).get(lang, ""),
        "seoDescription": (doc.get("seoDescription") or {}).get(lang, ""),
    }


async def list_admin(db: AsyncIOMotorDatabase) -> list[dict[str, Any]]:
    cursor = db.categories.find().sort("order", 1)
    docs = await cursor.to_list(length=100)
    return [doc_to_admin_category(d) for d in docs]


async def list_public(db: AsyncIOMotorDatabase, lang: str) -> list[dict[str, Any]]:
    cursor = db.categories.find().sort("order", 1)
    docs = await cursor.to_list(length=100)
    return [doc_to_public_category(d, lang) for d in docs]


async def get_by_slug(db: AsyncIOMotorDatabase, slug: str) -> dict[str, Any] | None:
    return await db.categories.find_one({"slug": slug})
