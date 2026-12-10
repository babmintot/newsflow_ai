from sqlalchemy import Column, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base
import uuid

class InterestTag(Base):
    __tablename__ = "interest_tag"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(50), unique=True, nullable=False)
    description = Column(Text, nullable=True)
    
    user_interests = relationship("UserInterest", back_populates="tag")
    articles = relationship("ArticleTag", back_populates="tag")