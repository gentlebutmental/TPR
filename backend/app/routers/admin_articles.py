from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel

from app.db import get_db
from app.models.article import ArticleInput
from app.services import articles as article_service

router = APIRouter(prefix="/api/admin", tags=["admin-articles"])


@router.get("/articles")
async def list_articles(
    status: str | None = Query(None, pattern="^(draft|published|archived)$"),
    category: str | None = None,
    lang: str | None = Query(None, pattern="^(ne|en)$"),
    search: str | None = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
):
    db = get_db()
    return await article_service.list_admin(
        db,
        status=status,
        category=category,
        lang=lang,
        search=search,
        page=page,
        limit=limit,
    )


@router.get("/articles/{id}")
async def get_article(id: str):
    db = get_db()
    try:
        article = await article_service.get_admin_by_id(db, id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid article id") from None
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    return article


@router.post("/articles", status_code=201)
async def create_article(body: ArticleInput):
    db = get_db()
    payload = body.model_dump(exclude_none=True)
    article, conflict = await article_service.create_article(db, payload)
    if conflict:
        raise HTTPException(
            status_code=409,
            detail={"code": "slug_conflict", "message": f"Slug already in use: {conflict}"},
        )
    return article


@router.put("/articles/{id}")
async def update_article(id: str, body: ArticleInput):
    db = get_db()
    payload = body.model_dump(exclude_none=True)
    try:
        article, err = await article_service.update_article(db, id, payload)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid article id") from None
    if err == "not_found":
        raise HTTPException(status_code=404, detail="Article not found")
    if err:
        raise HTTPException(
            status_code=409,
            detail={"code": "slug_conflict", "message": f"Slug already in use: {err}"},
        )
    return article


@router.delete("/articles/{id}")
async def archive_article(id: str):
    db = get_db()
    try:
        result = await article_service.archive_article(db, id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid article id") from None
    if not result:
        raise HTTPException(status_code=404, detail="Article not found")
    return result


class PublishBody(BaseModel):
    lang: str | None = None
    all: bool | None = None


@router.post("/articles/{id}/publish")
async def publish_article(id: str, body: PublishBody):
    db = get_db()
    try:
        article, err = await article_service.publish_article(
            db,
            id,
            lang=body.lang,
            publish_all=bool(body.all),
        )
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid article id") from None
    if err == "not_found":
        raise HTTPException(status_code=404, detail="Article not found")
    if err == "no_translation":
        raise HTTPException(status_code=422, detail="Translation missing for requested language")
    if err == "bad_request":
        raise HTTPException(status_code=400, detail="Provide lang or all:true")
    if err:
        raise HTTPException(status_code=409, detail=err)
    return article


@router.post("/articles/{id}/unpublish")
async def unpublish_article(id: str, body: PublishBody):
    db = get_db()
    try:
        article, err = await article_service.unpublish_article(
            db,
            id,
            lang=body.lang,
            unpublish_all=bool(body.all),
        )
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid article id") from None
    if err == "not_found":
        raise HTTPException(status_code=404, detail="Article not found")
    if err == "bad_request":
        raise HTTPException(status_code=400, detail="Provide lang or all:true")
    return article
