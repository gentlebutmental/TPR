from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

ArticleStatus = Literal["draft", "published", "archived"]
PublishStatus = Literal["missing", "draft", "published"]
Lang = Literal["ne", "en"]


class Author(BaseModel):
    name: str
    slug: str


class HeroImageAlt(BaseModel):
    ne: str = ""
    en: str = ""


class HeroImage(BaseModel):
    url: str
    alt: HeroImageAlt = Field(default_factory=HeroImageAlt)


class Translation(BaseModel):
    title: str = ""
    slug: str = ""
    excerpt: str = ""
    body: list[str] = Field(default_factory=list)
    seoTitle: str = ""
    seoDescription: str = ""
    facebookCaption: str = ""
    facebookHook: str = ""
    facebookHashtags: list[str] = Field(default_factory=list)
    publishStatus: PublishStatus = "missing"


class ArticleTranslations(BaseModel):
    ne: Translation | None = None
    en: Translation | None = None


class ArticleInput(BaseModel):
    category: str
    status: ArticleStatus = "draft"
    isFeatured: bool = False
    isBreaking: bool = False
    author: Author
    heroImage: HeroImage
    tags: list[str] = Field(default_factory=list)
    translations: ArticleTranslations


class ArticleDocument(ArticleInput):
    id: str | None = None
    legacyId: str | None = None
    createdAt: datetime | None = None
    publishedAt: datetime | None = None
    updatedAt: datetime | None = None
