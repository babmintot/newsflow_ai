from sqlalchemy import Column, String, DateTime, ForeignKey, text # <-- ДОБАВЬ text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base
import uuid

class UserInteraction(Base):
    __tablename__ = "user_interaction"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    article_id = Column(UUID(as_uuid=True), ForeignKey("news_article.id"), nullable=False)
    action = Column(String(20), nullable=False)
    # ИСПРАВЛЕНО:
    created_at = Column(DateTime(timezone=True), server_default=text("CURRENT_TIMESTAMP"))
    
    user = relationship("User", back_populates="interactions")
    article = relationship("NewsArticle", back_populates="interactions")