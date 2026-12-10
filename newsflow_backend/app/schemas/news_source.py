from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from uuid import UUID

class NewsSourceCreate(BaseModel):
    """Схема для создания источника"""
    name: str
    url: str
    rss_feed_url: Optional[str] = None
    is_active: bool = True

class NewsSourceUpdate(BaseModel):
    """Схема для обновления источника"""
    name: Optional[str] = None
    url: Optional[str] = None
    rss_feed_url: Optional[str] = None
    is_active: Optional[bool] = None

class NewsSourceResponse(BaseModel):
    """Схема ответа"""
    id: UUID
    name: str
    url: str
    rss_feed_url: Optional[str]
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True