from typing import Any, Generic, TypeVar

from pydantic import BaseModel, Field

T = TypeVar("T")


class PaginationMeta(BaseModel):
    total: int
    page: int
    limit: int
    hasMore: bool


class PaginatedResponse(BaseModel, Generic[T]):
    data: list[T]
    meta: PaginationMeta


class ErrorDetail(BaseModel):
    code: str
    message: str
    field: str | None = None


class ErrorEnvelope(BaseModel):
    error: ErrorDetail
    errors: list[ErrorDetail] = Field(default_factory=list)


def paginate(total: int, page: int, limit: int) -> PaginationMeta:
    return PaginationMeta(
        total=total,
        page=page,
        limit=limit,
        hasMore=(page * limit) < total,
    )


def clamp_page(page: int) -> int:
    return max(1, page)


def clamp_limit(limit: int, default: int = 20, maximum: int = 100) -> int:
    if limit < 1:
        return default
    return min(limit, maximum)
