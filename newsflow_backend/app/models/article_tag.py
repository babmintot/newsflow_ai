from sqlalchemy import Column, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base

class ArticleTag(Base):
    __tablename__ = "article_tag"
    
    article_id = Column(UUID(as_uuid=True), ForeignKey("news_article.id"), primary_key=True)
    tag_id = Column(UUID(as_uuid=True), ForeignKey("interest_tag.id"), primary_key=True)
    
    article = relationship("NewsArticle", back_populates="tags")
    tag = relationship("InterestTag", back_populates="articles")