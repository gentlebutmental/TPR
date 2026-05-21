from fastapi import APIRouter, HTTPException, Query

from app.db import get_db
from app.services import articles as article_service

router = APIRouter(prefix="/api/public", tags=["public-articles"])


@router.get("/articles")
async def list_articles(
    lang: str = Query(..., pattern="^(ne|en)$"),
    category: str | None = None,
    featured: bool | None = None,
    breaking: bool | None = None,
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=50),
):
    db = get_db()
    result = await article_service.list_public(
        db,
        lang=lang,
        category=category,
        featured=featured,
        breaking=breaking,
        page=page,
        limit=limit,
    )
    if result.pop("not_found_category", False):
        raise HTTPException(status_code=404, detail="Category not found")
    return result


@router.get("/articles/{slug}")
async def get_article(
    slug: str,
    lang: str = Query(..., pattern="^(ne|en)$"),
):
    db = get_db()
    article = await article_service.get_public_by_slug(db, lang, slug)
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    return article


@router.get("/categories/{category_slug}/articles")
async def list_by_category(
    category_slug: str,
    lang: str = Query(..., pattern="^(ne|en)$"),
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=50),
):
    db = get_db()
    result = await article_service.list_public(
        db,
        lang=lang,
        category=category_slug,
        page=page,
        limit=limit,
    )
    if result.pop("not_found_category", False):
        raise HTTPException(status_code=404, detail="Category not found")
    return result
