from sqlalchemy import Column, Float, DateTime, ForeignKey, UniqueConstraint, text # <-- ДОБАВЬ text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base
import uuid

class UserInterest(Base):
    __tablename__ = "user_interest"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    tag_id = Column(UUID(as_uuid=True), ForeignKey("interest_tag.id"), nullable=False)
    weight = Column(Float, default=0.5)
    # ИСПРАВЛЕНО:
    updated_at = Column(DateTime(timezone=True), server_default=text("CURRENT_TIMESTAMP"))
    
    user = relationship("User", back_populates="interests")
    tag = relationship("InterestTag", back_populates="user_interests")
    
    __table_args__ = (
        UniqueConstraint('user_id', 'tag_id', name='uq_user_tag'),
    )