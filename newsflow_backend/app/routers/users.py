from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional
import uuid
from datetime import datetime, date, time
from app.utils import parse_from_date, parse_to_date
from app.database import get_db
from app.models.user import User
from app.schemas.user import UserCreate, UserUpdate, UserResponse
from app.schemas.pagination import PaginatedResponse
from app.exceptions import NotFoundError, ConflictError, BusinessValidationError

router = APIRouter(prefix="/users", tags=["users"])

ALLOWED_SORT_FIELDS = {"id", "username", "email", "role", "created_at"}


@router.post("/", response_model=UserResponse, status_code=201)
def create_user(user: UserCreate, db: Session = Depends(get_db)):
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
        created_at=datetime.utcnow()
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


@router.get("/", response_model=PaginatedResponse[UserResponse])
def get_users(
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=100),
    sort_by: str = Query("created_at"),
    sort_order: str = Query("desc", pattern="^(asc|desc)$"),
    # ФИЛЬТРЫ
    role: Optional[str] = Query(None, description="Фильтр по роли"),
    search: Optional[str] = Query(None, min_length=2, description="Поиск по username/email"),
    created_after: Optional[str] = Query(None, description="Создан после (YYYY-MM-DD)"),
    created_before: Optional[str] = Query(None, description="Создан до (YYYY-MM-DD)"),
    db: Session = Depends(get_db)
):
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

    # 3. МЕТАДАННЫЕ (после фильтров!)
    total = query.count()
    total_pages = (total + per_page - 1) // per_page if per_page > 0 else 0

    # 4. СОРТИРОВКА
    sort_column = getattr(User, sort_by)
    if sort_order == "desc":
        sort_column = sort_column.desc()
    query = query.order_by(sort_column)

    # 5. ПАГИНАЦИЯ
    items = query.offset((page - 1) * per_page).limit(per_page).all()

    return {
        "items": items,
        "total": total,
        "page": page,
        "per_page": per_page,
        "total_pages": total_pages
    }


@router.get("/{user_id}", response_model=UserResponse)
def get_user(user_id: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise NotFoundError("User", user_id)
    return user


@router.put("/{user_id}", response_model=UserResponse)
def update_user(user_id: str, user: UserUpdate, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.id == user_id).first()
    if not db_user:
        raise NotFoundError("User", user_id)
    
    update_data = user.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_user, key, value)
    
    db.commit()
    db.refresh(db_user)
    return db_user


@router.patch("/{user_id}", response_model=UserResponse)
def partial_update_user(user_id: str, user: UserUpdate, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.id == user_id).first()
    if not db_user:
        raise NotFoundError("User", user_id)
    
    update_data = user.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_user, key, value)
    
    db.commit()
    db.refresh(db_user)
    return db_user


@router.delete("/{user_id}", status_code=204)
def delete_user(user_id: str, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.id == user_id).first()
    if not db_user:
        raise NotFoundError("User", user_id)
    
    db.delete(db_user)
    db.commit()
    return None