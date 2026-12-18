from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional, List
import uuid
from datetime import datetime, date, time

from app.database import get_db
from app.models.user import User
from app.schemas.user import (
    UserCreate,
    UserUpdate,
    UserResponse,
    UserResponseAdmin,
)
from app.schemas.pagination import PaginatedResponse
from app.exceptions import NotFoundError, ConflictError, BusinessValidationError

# === ПР-13: Импорты для JWT-аутентификации ===
from app.core.dependencies import get_current_user, require_role
from app.models.user import User as UserModel

router = APIRouter(prefix="/users", tags=["users"])

ALLOWED_SORT_FIELDS = {"id", "username", "email", "role", "created_at"}


@router.post("/", status_code=201)
def create_user(
    user: UserCreate,
    current_user: UserModel = Depends(require_role("admin")),
    db: Session = Depends(get_db),
):
    """Создание пользователя. Только для администраторов."""
    existing = db.query(User).filter(User.username == user.username).first()
    if existing:
        raise ConflictError("username", "Username already exists")

    existing_email = db.query(User).filter(User.email == user.email).first()
    if existing_email:
        raise ConflictError("email", "Email already registered")

    db_user = User(
        id=uuid.uuid4(),
        username=user.username,
        email=user.email,
        password_hash=user.password_hash,
        role=user.role,
        created_at=datetime.utcnow(),
        is_active=True,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    # Admin видит email в ответе
    return UserResponseAdmin.from_orm(db_user)


@router.get("/")
def get_users(
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=100),
    sort_by: str = Query("created_at"),
    sort_order: str = Query("desc", pattern="^(asc|desc)$"),
    role: Optional[str] = Query(None, description="Фильтр по роли"),
    search: Optional[str] = Query(None, min_length=2, description="Поиск по username/email"),
    created_after: Optional[str] = Query(None, description="Создан после (YYYY-MM-DD)"),
    created_before: Optional[str] = Query(None, description="Создан до (YYYY-MM-DD)"),
    current_user: UserModel = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Получение списка пользователей. Любой авторизованный пользователь."""
    if sort_by not in ALLOWED_SORT_FIELDS:
        raise BusinessValidationError("sort_by", f"Invalid sort field. Allowed: {ALLOWED_SORT_FIELDS}")

    query = db.query(User)

    # 1. ФИЛЬТРАЦИЯ
    if role:
        query = query.filter(User.role == role)
    if created_after:
        dt_after = datetime.combine(date.fromisoformat(created_after), time.min)
        query = query.filter(User.created_at >= dt_after)
    if created_before:
        dt_before = datetime.combine(date.fromisoformat(created_before), time.max)
        query = query.filter(User.created_at <= dt_before)

    # 2. ПОИСК
    if search:
        pattern = f"%{search}%"
        query = query.filter(
            (User.username.ilike(pattern)) | (User.email.ilike(pattern))
        )

    # 3. МЕТАДАННЫЕ
    total = query.count()
    total_pages = (total + per_page - 1) // per_page if per_page > 0 else 0

    # 4. СОРТИРОВКА
    sort_column = getattr(User, sort_by)
    if sort_order == "desc":
        sort_column = sort_column.desc()
    query = query.order_by(sort_column)

    # 5. ПАГИНАЦИЯ
    items = query.offset((page - 1) * per_page).limit(per_page).all()

    # 6. ВЫБОР СХЕМЫ ПО РОЛИ (ПР-14: закрытие IDOR-утечки email)
    if current_user.role == "admin":
        items_response = [UserResponseAdmin.from_orm(u) for u in items]
    else:
        items_response = [UserResponse.from_orm(u) for u in items]

    return {
        "items": items_response,
        "total": total,
        "page": page,
        "per_page": per_page,
        "total_pages": total_pages,
    }


@router.get("/{user_id}")
def get_user(
    user_id: str,
    current_user: UserModel = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Получение пользователя по ID. Email виден только admin."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise NotFoundError("User", user_id)

    # ПР-14: выбор схемы по роли
    if current_user.role == "admin":
        return UserResponseAdmin.from_orm(user)
    return UserResponse.from_orm(user)


@router.put("/{user_id}")
def update_user(
    user_id: str,
    user: UserUpdate,
    current_user: UserModel = Depends(require_role("admin")),
    db: Session = Depends(get_db),
):
    """Полное обновление пользователя. Только для администраторов."""
    db_user = db.query(User).filter(User.id == user_id).first()
    if not db_user:
        raise NotFoundError("User", user_id)

    update_data = user.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_user, key, value)

    db.commit()
    db.refresh(db_user)
    return UserResponseAdmin.from_orm(db_user)


@router.patch("/{user_id}")
def partial_update_user(
    user_id: str,
    user: UserUpdate,
    current_user: UserModel = Depends(require_role("admin")),
    db: Session = Depends(get_db),
):
    """Частичное обновление пользователя. Только для администраторов."""
    db_user = db.query(User).filter(User.id == user_id).first()
    if not db_user:
        raise NotFoundError("User", user_id)

    update_data = user.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_user, key, value)

    db.commit()
    db.refresh(db_user)
    return UserResponseAdmin.from_orm(db_user)


@router.delete("/{user_id}", status_code=204)
def delete_user(
    user_id: str,
    current_user: UserModel = Depends(require_role("admin")),
    db: Session = Depends(get_db),
):
    """Удаление пользователя. Только для администраторов."""
    db_user = db.query(User).filter(User.id == user_id).first()
    if not db_user:
        raise NotFoundError("User", user_id)

    db.delete(db_user)
    db.commit()
    return None