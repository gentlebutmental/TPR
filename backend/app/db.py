from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase

from app.config import settings

_client: AsyncIOMotorClient | None = None


def get_client() -> AsyncIOMotorClient:
    global _client
    if _client is None:
        _client = AsyncIOMotorClient(settings.mongodb_uri)
    return _client


def get_db() -> AsyncIOMotorDatabase:
    return get_client()[settings.mongodb_db]


async def ping_db() -> bool:
    try:
        await get_client().admin.command("ping")
        return True
    except Exception:
        return False


async def ensure_indexes() -> None:
    db = get_db()
    articles = db.articles
    await articles.create_index(
        [("translations.ne.slug", 1)],
        unique=True,
        sparse=True,
        name="slug_ne_unique",
    )
    await articles.create_index(
        [("translations.en.slug", 1)],
        unique=True,
        sparse=True,
        name="slug_en_unique",
    )
    await articles.create_index([("category", 1), ("publishedAt", -1)])
    await articles.create_index([("status", 1), ("publishedAt", -1)])
    await articles.create_index([("legacyId", 1)], unique=True, sparse=True)

    categories = db.categories
    await categories.create_index([("slug", 1)], unique=True)
    # site_settings uses _id: "singleton" — _id index is implicit


async def close_db() -> None:
    global _client
    if _client is not None:
        _client.close()
        _client = None
