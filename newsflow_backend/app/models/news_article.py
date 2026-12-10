# app/models/news_article.py

from sqlalchemy import Column, String, Text, DateTime, Boolean, ForeignKey, Integer, text # ⭐ Добавлен Integer
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base
import uuid

class NewsArticle(Base):
    __tablename__ = "news_article"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    source_id = Column(UUID(as_uuid=True), ForeignKey("news_source.id"), nullable=False)
    title = Column(String(500), nullable=False)
    content = Column(Text, nullable=True)
    url = Column(String(500), unique=True, nullable=False)
    vector_embedding = Column(Text, nullable=True) # Ваше существующее поле
    published_at = Column(DateTime(timezone=True), nullable=False)
    fetched_at = Column(DateTime(timezone=True), server_default=text("CURRENT_TIMESTAMP"))
    category = Column(String(50), nullable=True)
    is_blocked = Column(Boolean, default=False)
    blocked_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    blocked_at = Column(DateTime(timezone=True), nullable=True)
    
    # ⭐ НОВОЕ ДЛЯ ПР-10: Поле для оптимистичной блокировки
    version = Column(Integer, default=1, nullable=False)
    
    source = relationship("NewsSource", back_populates="articles")
    tags = relationship("ArticleTag", back_populates="article")
    interactions = relationship("UserInteraction", back_populates="article")

    # ⭐ НОВОЕ ДЛЯ ПР-10: Включаем оптимистичную блокировку в SQLAlchemy
    __mapper_args__ = {
        "version_id_col": version
    }