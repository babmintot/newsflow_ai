from sqlalchemy import Column, String, DateTime, Boolean, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base
import uuid


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False, default='reader')
    is_active = Column(Boolean, nullable=False, default=True)  # ← ЭТА СТРОКА

    created_at = Column(DateTime(timezone=True), server_default=text("CURRENT_TIMESTAMP"))
    last_login_at = Column(DateTime(timezone=True), nullable=True)

    interests = relationship("UserInterest", back_populates="user")
    interactions = relationship("UserInteraction", back_populates="user")