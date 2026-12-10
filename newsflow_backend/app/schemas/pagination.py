# app/schemas/pagination.py

from pydantic import BaseModel
from typing import List, Generic, TypeVar, Optional
from datetime import datetime

T = TypeVar('T')


class PaginatedResponse(BaseModel, Generic[T]):
    """Стандартный ответ с пагинацией"""
    items: List[T]
    total: int
    page: int
    per_page: int
    total_pages: int


class ErrorResponse(BaseModel):
    """Единый формат ошибки"""
    detail: str
    error_code: str
    field: Optional[str] = None