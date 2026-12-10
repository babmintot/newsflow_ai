from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from uuid import UUID

class NewsArticleCreate(BaseModel):
    """Схема для создания статьи"""
    source_id: UUID
    title: str
    content: Optional[str] = None
    url: str
    published_at: datetime
    category: Optional[str] = None

class NewsArticleUpdate(BaseModel):
    """Схема для обновления статьи"""
    title: Optional[str] = None
    content: Optional[str] = None
    url: Optional[str] = None
    category: Optional[str] = None
    is_blocked: Optional[bool] = None

class NewsArticleResponse(BaseModel):
    """Схема ответа"""
    id: UUID
    source_id: UUID
    title: str
    content: Optional[str]
    url: str
    published_at: datetime
    fetched_at: datetime
    category: Optional[str]
    is_blocked: bool

    class Config:
        from_attributes = True