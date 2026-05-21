from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.db import close_db, ensure_indexes
from app.routers import (
    admin_articles,
    admin_categories,
    admin_site_settings,
    health,
    public_articles,
    public_categories,
    public_site_settings,
    public_sitemap,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    await ensure_indexes()
    yield
    await close_db()


app = FastAPI(
    title="TPR News API",
    version=settings.app_version,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(public_articles.router)
app.include_router(public_categories.router)
app.include_router(public_site_settings.router)
app.include_router(public_sitemap.router)
app.include_router(admin_articles.router)
app.include_router(admin_categories.router)
app.include_router(admin_site_settings.router)
