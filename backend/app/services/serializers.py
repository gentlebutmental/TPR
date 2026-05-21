from datetime import datetime
from typing import Any

from bson import ObjectId


def oid_str(value: Any) -> str:
    if isinstance(value, ObjectId):
        return str(value)
    return str(value)


def iso_dt(value: Any) -> str | None:
    if value is None:
        return None
    if isinstance(value, datetime):
        return value.isoformat().replace("+00:00", "Z")
    return str(value)


def doc_to_admin_list_item(doc: dict[str, Any]) -> dict[str, Any]:
    translations = {}
    for lang in ("ne", "en"):
        t = (doc.get("translations") or {}).get(lang)
        if not t:
            continue
        translations[lang] = {
            "title": t.get("title", ""),
            "slug": t.get("slug", ""),
            "publishStatus": t.get("publishStatus", "missing"),
        }
    return {
        "id": oid_str(doc["_id"]),
        "category": doc.get("category"),
        "status": doc.get("status"),
        "isFeatured": doc.get("isFeatured", False),
        "isBreaking": doc.get("isBreaking", False),
        "author": doc.get("author"),
        "heroImage": {"url": (doc.get("heroImage") or {}).get("url", "")},
        "publishedAt": iso_dt(doc.get("publishedAt")),
        "updatedAt": iso_dt(doc.get("updatedAt")),
        "translations": translations,
    }


def doc_to_admin_full(doc: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": oid_str(doc["_id"]),
        "category": doc.get("category"),
        "status": doc.get("status"),
        "isFeatured": doc.get("isFeatured", False),
        "isBreaking": doc.get("isBreaking", False),
        "createdAt": iso_dt(doc.get("createdAt")),
        "publishedAt": iso_dt(doc.get("publishedAt")),
        "updatedAt": iso_dt(doc.get("updatedAt")),
        "author": doc.get("author"),
        "heroImage": doc.get("heroImage"),
        "tags": doc.get("tags", []),
        "translations": doc.get("translations", {}),
    }


def doc_to_public_card(doc: dict[str, Any], lang: str, category_label: str) -> dict[str, Any]:
    t = (doc.get("translations") or {}).get(lang, {})
    hero = doc.get("heroImage") or {}
    alt = (hero.get("alt") or {}).get(lang, "")
    author = doc.get("author") or {}
    return {
        "id": oid_str(doc["_id"]),
        "lang": lang,
        "category": {"slug": doc.get("category"), "label": category_label},
        "title": t.get("title", ""),
        "slug": t.get("slug", ""),
        "excerpt": t.get("excerpt", ""),
        "heroImage": {"url": hero.get("url", ""), "alt": alt},
        "author": author.get("name", "") if isinstance(author, dict) else str(author),
        "publishedAt": iso_dt(doc.get("publishedAt")),
        "isFeatured": doc.get("isFeatured", False),
        "isBreaking": doc.get("isBreaking", False),
    }


def build_alternates(doc: dict[str, Any]) -> dict[str, Any]:
    alternates = {}
    for lang in ("ne", "en"):
        t = (doc.get("translations") or {}).get(lang)
        if not t:
            continue
        alternates[lang] = {
            "slug": t.get("slug", ""),
            "published": t.get("publishStatus") == "published"
            and doc.get("status") == "published",
        }
    return alternates


def doc_to_public_detail(
    doc: dict[str, Any],
    lang: str,
    category: dict[str, Any] | None,
) -> dict[str, Any]:
    t = (doc.get("translations") or {}).get(lang, {})
    hero = doc.get("heroImage") or {}
    cat = category or {}
    labels = cat.get("labels") or {}
    seo_title = cat.get("seoTitle") or {}
    seo_desc = cat.get("seoDescription") or {}
    return {
        "id": oid_str(doc["_id"]),
        "lang": lang,
        "category": {
            "slug": doc.get("category"),
            "label": labels.get(lang, ""),
            "seoTitle": seo_title.get(lang, ""),
            "seoDescription": seo_desc.get(lang, ""),
        },
        "author": doc.get("author"),
        "isFeatured": doc.get("isFeatured", False),
        "isBreaking": doc.get("isBreaking", False),
        "publishedAt": iso_dt(doc.get("publishedAt")),
        "updatedAt": iso_dt(doc.get("updatedAt")),
        "tags": doc.get("tags", []),
        "heroImage": {
            "url": hero.get("url", ""),
            "alt": (hero.get("alt") or {}).get(lang, ""),
        },
        "translation": {
            "title": t.get("title", ""),
            "slug": t.get("slug", ""),
            "excerpt": t.get("excerpt", ""),
            "body": t.get("body", []),
            "seoTitle": t.get("seoTitle", ""),
            "seoDescription": t.get("seoDescription", ""),
            "facebookCaption": t.get("facebookCaption", ""),
            "facebookHook": t.get("facebookHook", ""),
            "facebookHashtags": t.get("facebookHashtags", []),
        },
        "alternates": build_alternates(doc),
    }
