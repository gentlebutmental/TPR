"""Sacred visibility rule — see docs/backend-implementation-guide.md §3."""

from typing import Any

Lang = str


def get_translation(article: dict[str, Any], lang: Lang) -> dict[str, Any] | None:
    translations = article.get("translations") or {}
    t = translations.get(lang)
    return t if isinstance(t, dict) else None


def is_language_published(article: dict[str, Any], lang: Lang) -> bool:
    t = get_translation(article, lang)
    return bool(t) and t.get("publishStatus") == "published"


def is_article_publicly_visible(article: dict[str, Any], lang: Lang) -> bool:
    if article.get("status") != "published":
        return False
    return is_language_published(article, lang)


def public_filter(lang: Lang) -> dict[str, Any]:
    return {
        "status": "published",
        f"translations.{lang}.publishStatus": "published",
    }


def slug_filter(lang: Lang, slug: str) -> dict[str, Any]:
    return {
        **public_filter(lang),
        f"translations.{lang}.slug": slug,
    }
