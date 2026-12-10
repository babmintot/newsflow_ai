# app/models/news_source.py

from sqlalchemy import Column, String, Boolean, DateTime, Integer, text # ⭐ Добавлен Integer
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base
import uuid

class NewsSource(Base):
    __tablename__ = "news_source"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(100), nullable=False)
    url = Column(String(255), unique=True, nullable=False)
    rss_feed_url = Column(String(255), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=text("CURRENT_TIMESTAMP"))
    
    # ⭐ НОВОЕ ДЛЯ ПР-10: Счетчик статей для быстрой атомарной загрузки RSS
    articles_count = Column(Integer, default=0)
    
    articles = relationship("NewsArticle", back_populates="source")