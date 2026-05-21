from datetime import datetime, timezone
from typing import Any

from bson import ObjectId
from bson.errors import InvalidId
from motor.motor_asyncio import AsyncIOMotorDatabase
from pymongo import ReturnDocument

from app.models.common import clamp_limit, clamp_page, paginate
from app.services.serializers import (
    doc_to_admin_full,
    doc_to_admin_list_item,
    doc_to_public_card,
    doc_to_public_detail,
)
from app.services.visibility import is_article_publicly_visible, public_filter, slug_filter


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _parse_oid(id: str) -> ObjectId:
    try:
        return ObjectId(id)
    except InvalidId as e:
        raise ValueError("invalid_id") from e


async def _category_label(db: AsyncIOMotorDatabase, slug: str, lang: str) -> str:
    cat = await db.categories.find_one({"slug": slug})
    if not cat:
        return slug
    return (cat.get("labels") or {}).get(lang, slug)


async def _get_category(db: AsyncIOMotorDatabase, slug: str) -> dict[str, Any] | None:
    return await db.categories.find_one({"slug": slug})


async def list_admin(
    db: AsyncIOMotorDatabase,
    *,
    status: str | None = None,
    category: str | None = None,
    lang: str | None = None,
    search: str | None = None,
    page: int = 1,
    limit: int = 20,
) -> dict[str, Any]:
    page = clamp_page(page)
    limit = clamp_limit(limit, default=20, maximum=100)
    query: dict[str, Any] = {}
    if status:
        query["status"] = status
    if category:
        query["category"] = category
    if lang in ("ne", "en"):
        query[f"translations.{lang}"] = {"$exists": True}
    if search:
        query["$or"] = [
            {"translations.ne.title": {"$regex": search, "$options": "i"}},
            {"translations.en.title": {"$regex": search, "$options": "i"}},
            {"translations.ne.excerpt": {"$regex": search, "$options": "i"}},
            {"translations.en.excerpt": {"$regex": search, "$options": "i"}},
        ]

    total = await db.articles.count_documents(query)
    cursor = (
        db.articles.find(query)
        .sort("updatedAt", -1)
        .skip((page - 1) * limit)
        .limit(limit)
    )
    docs = await cursor.to_list(length=limit)
    return {
        "data": [doc_to_admin_list_item(d) for d in docs],
        "meta": paginate(total, page, limit).model_dump(),
    }


async def get_admin_by_id(db: AsyncIOMotorDatabase, id: str) -> dict[str, Any] | None:
    doc = await db.articles.find_one({"_id": _parse_oid(id)})
    if not doc:
        return None
    return doc_to_admin_full(doc)


async def _slug_conflict(
    db: AsyncIOMotorDatabase,
    translations: dict[str, Any],
    exclude_id: ObjectId | None = None,
) -> str | None:
    for lang in ("ne", "en"):
        t = translations.get(lang) or {}
        slug = t.get("slug")
        if not slug:
            continue
        q: dict[str, Any] = {f"translations.{lang}.slug": slug}
        if exclude_id:
            q["_id"] = {"$ne": exclude_id}
        existing = await db.articles.find_one(q, projection={"_id": 1})
        if existing:
            return f"{lang}:{slug}"
    return None


def _prepare_article_payload(payload: dict[str, Any], *, existing: dict[str, Any] | None = None) -> dict[str, Any]:
    now = _now()
    doc = dict(payload)
    doc.pop("id", None)
    doc.pop("createdAt", None)
    doc.pop("publishedAt", None)
    doc.pop("updatedAt", None)
    doc["updatedAt"] = now
    if existing is None:
        doc["createdAt"] = now
        if doc.get("status") == "published" and not doc.get("publishedAt"):
            doc["publishedAt"] = now
    else:
        doc["createdAt"] = existing.get("createdAt", now)
        if doc.get("status") == "published":
            doc["publishedAt"] = existing.get("publishedAt") or now
        else:
            doc["publishedAt"] = existing.get("publishedAt")
    return doc


async def create_article(db: AsyncIOMotorDatabase, payload: dict[str, Any]) -> tuple[dict[str, Any] | None, str | None]:
    conflict = await _slug_conflict(db, payload.get("translations") or {})
    if conflict:
        return None, conflict
    doc = _prepare_article_payload(payload)
    result = await db.articles.insert_one(doc)
    saved = await db.articles.find_one({"_id": result.inserted_id})
    return doc_to_admin_full(saved), None


async def update_article(
    db: AsyncIOMotorDatabase,
    id: str,
    payload: dict[str, Any],
) -> tuple[dict[str, Any] | None, str | None]:
    oid = _parse_oid(id)
    existing = await db.articles.find_one({"_id": oid})
    if not existing:
        return None, "not_found"
    conflict = await _slug_conflict(db, payload.get("translations") or {}, exclude_id=oid)
    if conflict:
        return None, conflict
    doc = _prepare_article_payload(payload, existing=existing)
    saved = await db.articles.find_one_and_update(
        {"_id": oid},
        {"$set": doc},
        return_document=ReturnDocument.AFTER,
    )
    return doc_to_admin_full(saved), None


async def archive_article(db: AsyncIOMotorDatabase, id: str) -> dict[str, Any] | None:
    oid = _parse_oid(id)
    saved = await db.articles.find_one_and_update(
        {"_id": oid},
        {"$set": {"status": "archived", "updatedAt": _now()}},
        return_document=ReturnDocument.AFTER,
    )
    if not saved:
        return None
    return {"id": str(saved["_id"]), "status": "archived"}


async def list_public(
    db: AsyncIOMotorDatabase,
    *,
    lang: str,
    category: str | None = None,
    featured: bool | None = None,
    breaking: bool | None = None,
    page: int = 1,
    limit: int = 12,
) -> dict[str, Any]:
    page = clamp_page(page)
    limit = clamp_limit(limit, default=12, maximum=50)
    query = dict(public_filter(lang))
    if category:
        query["category"] = category
        if not await _get_category(db, category):
            return {"data": [], "meta": paginate(0, page, limit).model_dump(), "not_found_category": True}
    if featured is not None:
        query["isFeatured"] = featured
    if breaking is not None:
        query["isBreaking"] = breaking

    total = await db.articles.count_documents(query)
    cursor = (
        db.articles.find(query)
        .sort("publishedAt", -1)
        .skip((page - 1) * limit)
        .limit(limit)
    )
    docs = await cursor.to_list(length=limit)
    cards = []
    for doc in docs:
        label = await _category_label(db, doc.get("category", ""), lang)
        cards.append(doc_to_public_card(doc, lang, label))
    return {
        "data": cards,
        "meta": paginate(total, page, limit).model_dump(),
    }


async def get_public_by_slug(
    db: AsyncIOMotorDatabase,
    lang: str,
    slug: str,
) -> dict[str, Any] | None:
    doc = await db.articles.find_one(slug_filter(lang, slug))
    if not doc or not is_article_publicly_visible(doc, lang):
        return None
    cat = await _get_category(db, doc.get("category", ""))
    return doc_to_public_detail(doc, lang, cat)


async def publish_article(
    db: AsyncIOMotorDatabase,
    id: str,
    *,
    lang: str | None = None,
    publish_all: bool = False,
) -> tuple[dict[str, Any] | None, str | None]:
    oid = _parse_oid(id)
    doc = await db.articles.find_one({"_id": oid})
    if not doc:
        return None, "not_found"
    translations = dict(doc.get("translations") or {})
    if publish_all:
        doc["status"] = "published"
        for lng in ("ne", "en"):
            if lng in translations and translations[lng].get("publishStatus") != "missing":
                translations[lng]["publishStatus"] = "published"
    elif lang in ("ne", "en"):
        if lang not in translations:
            return None, "no_translation"
        translations[lang]["publishStatus"] = "published"
        doc["status"] = "published"
    else:
        return None, "bad_request"
    doc["translations"] = translations
    return await update_article(db, id, {k: v for k, v in doc.items() if k != "_id"})


async def unpublish_article(
    db: AsyncIOMotorDatabase,
    id: str,
    *,
    lang: str | None = None,
    unpublish_all: bool = False,
) -> tuple[dict[str, Any] | None, str | None]:
    oid = _parse_oid(id)
    doc = await db.articles.find_one({"_id": oid})
    if not doc:
        return None, "not_found"
    translations = dict(doc.get("translations") or {})
    if unpublish_all:
        doc["status"] = "draft"
    elif lang in ("ne", "en"):
        if lang in translations:
            translations[lang]["publishStatus"] = "draft"
    else:
        return None, "bad_request"
    doc["translations"] = translations
    return await update_article(db, id, {k: v for k, v in doc.items() if k != "_id"})


async def sitemap_data(db: AsyncIOMotorDatabase) -> dict[str, Any]:
    static_paths = [
        "/ne",
        "/en",
        "/ne/national",
        "/en/national",
        "/ne/international",
        "/en/international",
        "/ne/sports",
        "/en/sports",
        "/ne/contact",
        "/en/contact",
        "/ne/editors-desk",
        "/en/editors-desk",
    ]
    now = _now().isoformat().replace("+00:00", "Z")
    static = [{"path": p, "lastmod": now} for p in static_paths]
    articles_out = []
    for lang in ("ne", "en"):
        cursor = db.articles.find(public_filter(lang))
        async for doc in cursor:
            t = (doc.get("translations") or {}).get(lang, {})
            slug = t.get("slug")
            if not slug:
                continue
            articles_out.append(
                {
                    "path": f"/{lang}/articles/{slug}",
                    "lastmod": iso_fallback(doc),
                }
            )
    return {"static": static, "articles": articles_out}


def iso_fallback(doc: dict[str, Any]) -> str:
    for key in ("updatedAt", "publishedAt", "createdAt"):
        v = doc.get(key)
        if hasattr(v, "isoformat"):
            return v.isoformat().replace("+00:00", "Z")
    return _now().isoformat().replace("+00:00", "Z")
