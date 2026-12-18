from datetime import datetime
from typing import Optional
from uuid import UUID  # ← ДОБАВЛЕНО

from pydantic import BaseModel, EmailStr, Field


class UserRegister(BaseModel):
    """Схема для регистрации нового пользователя"""
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=8)
    role: Optional[str] = "reader"


class UserLogin(BaseModel):
    """Схема для логина"""
    username: str
    password: str


class Token(BaseModel):
    """Схема JWT-токена"""
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    """Декодированный payload JWT-токена"""
    username: Optional[str] = None
    role: Optional[str] = None


class UserResponse(BaseModel):
    """Базовая схема — без email (для reader/analyst)"""
    id: UUID
    username: str
    role: str
    is_active: bool
    created_at: datetime
    last_login_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class UserResponseAdmin(UserResponse):
    """Расширенная схема — с email (только для admin)"""
    email: EmailStr


class UserLoginResponse(BaseModel):
    """Схема ответа при успешном логине"""
    access_token: str
    token_type: str
    user: UserResponse