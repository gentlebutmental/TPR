#!/usr/bin/env python3
"""Load frontend-exported JSON into MongoDB. Run from backend/: python scripts/seed.py"""

from __future__ import annotations

import asyncio
import json
import sys
from datetime import datetime
from pathlib import Path

from motor.motor_asyncio import AsyncIOMotorClient

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
sys.path.insert(0, str(ROOT))

from app.config import settings  # noqa: E402
from app.db import ensure_indexes  # noqa: E402


def parse_dt(value: str | None) -> datetime | None:
    if not value:
        return None
    # Seed uses +05:45 offsets; fromisoformat handles them in Py3.11+
    return datetime.fromisoformat(value.replace("Z", "+00:00"))


def load_json(name: str):
    with open(DATA / name, encoding="utf-8") as f:
        return json.load(f)


async def main() -> None:
    articles = load_json("seed_articles.json")
    categories = load_json("seed_categories.json")
    site_settings = load_json("seed_site_settings.json")

    for article in articles:
        article["publishedAt"] = parse_dt(article.get("publishedAt"))
        article["updatedAt"] = parse_dt(article.get("updatedAt"))
        article["createdAt"] = parse_dt(article.get("createdAt"))

    client = AsyncIOMotorClient(settings.mongodb_uri)
    db = client[settings.mongodb_db]

    await db.articles.delete_many({})
    await db.categories.delete_many({})
    await db.site_settings.delete_many({})

    if articles:
        await db.articles.insert_many(articles)
    if categories:
        await db.categories.insert_many(categories)
    await db.site_settings.replace_one(
        {"_id": "singleton"},
        site_settings,
        upsert=True,
    )

    await ensure_indexes()
    client.close()

    print(
        f"Seeded {len(articles)} articles, {len(categories)} categories, site_settings singleton"
    )
    print(f"Database: {settings.mongodb_db} @ {settings.mongodb_uri}")


if __name__ == "__main__":
    asyncio.run(main())
