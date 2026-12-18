from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional
import uuid
from datetime import datetime
from pydantic import BaseModel

from app.database import get_db
from app.models.news_source import NewsSource
from app.schemas.news_source import NewsSourceCreate, NewsSourceUpdate, NewsSourceResponse
from app.schemas.pagination import PaginatedResponse
from app.exceptions import NotFoundError, ConflictError, BusinessValidationError
from app.services.rss_fetch_service import fetch_rss_batch

# === ПР-13: Импорты для JWT-аутентификации ===
from app.core.dependencies import get_current_user, require_role
from app.models.user import User as UserModel

router = APIRouter(prefix="/news-sources", tags=["news-sources"])

ALLOWED_SORT_FIELDS = {"id", "name", "url", "is_active", "created_at"}


@router.post("/", response_model=NewsSourceResponse, status_code=201)
def create_source(
    source: NewsSourceCreate,
    current_user: UserModel = Depends(require_role("admin")),
    db: Session = Depends(get_db),
):
    """Создание источника. Только для администраторов."""
    existing = db.query(NewsSource).filter(NewsSource.url == source.url).first()
    if existing:
        raise ConflictError("url", "Source with this URL already exists")

    db_source = NewsSource(
        id=uuid.uuid4(),
        name=source.name,
        url=source.url,
        rss_feed_url=source.rss_feed_url,
        is_active=source.is_active,
        created_at=datetime.utcnow(),
    )
    db.add(db_source)
    db.commit()
    db.refresh(db_source)
    return db_source


@router.get("/", response_model=PaginatedResponse[NewsSourceResponse])
def get_sources(
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=100),
    sort_by: str = Query("created_at"),
    sort_order: str = Query("desc", pattern="^(asc|desc)$"),
    is_active: Optional[bool] = Query(None, description="Фильтр по активности"),
    search: Optional[str] = Query(None, min_length=2, description="Поиск по name или url"),
    current_user: UserModel = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Получение списка источников. Любой авторизованный пользователь."""
    if sort_by not in ALLOWED_SORT_FIELDS:
        raise BusinessValidationError("sort_by", f"Invalid sort field. Allowed: {ALLOWED_SORT_FIELDS}")

    query = db.query(NewsSource)

    # 1. ФИЛЬТРАЦИЯ
    if is_active is not None:
        query = query.filter(NewsSource.is_active == is_active)

    # 2. ПОИСК
    if search:
        search_pattern = f"%{search}%"
        query = query.filter(
            (NewsSource.name.ilike(search_pattern)) |
            (NewsSource.url.ilike(search_pattern))
        )

    # 3. МЕТАДАННЫЕ
    total = query.count()
    total_pages = (total + per_page - 1) // per_page if per_page > 0 else 0

    # 4. СОРТИРОВКА
    sort_column = getattr(NewsSource, sort_by)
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
        "total_pages": total_pages,
    }


@router.get("/{source_id}", response_model=NewsSourceResponse)
def get_source(
    source_id: str,
    current_user: UserModel = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Получение источника по ID. Любой авторизованный пользователь."""
    source = db.query(NewsSource).filter(NewsSource.id == source_id).first()
    if not source:
        raise NotFoundError("NewsSource", source_id)
    return source


@router.put("/{source_id}", response_model=NewsSourceResponse)
def update_source(
    source_id: str,
    source: NewsSourceUpdate,
    current_user: UserModel = Depends(require_role("admin")),
    db: Session = Depends(get_db),
):
    """Полное обновление источника. Только для администраторов."""
    db_source = db.query(NewsSource).filter(NewsSource.id == source_id).first()
    if not db_source:
        raise NotFoundError("NewsSource", source_id)

    update_data = source.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_source, key, value)

    db.commit()
    db.refresh(db_source)
    return db_source


@router.patch("/{source_id}", response_model=NewsSourceResponse)
def partial_update_source(
    source_id: str,
    source: NewsSourceUpdate,
    current_user: UserModel = Depends(require_role("admin")),
    db: Session = Depends(get_db),
):
    """Частичное обновление источника. Только для администраторов."""
    db_source = db.query(NewsSource).filter(NewsSource.id == source_id).first()
    if not db_source:
        raise NotFoundError("NewsSource", source_id)

    update_data = source.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_source, key, value)

    db.commit()
    db.refresh(db_source)
    return db_source


@router.delete("/{source_id}", status_code=204)
def delete_source(
    source_id: str,
    current_user: UserModel = Depends(require_role("admin")),
    db: Session = Depends(get_db),
):
    """Удаление источника. Только для администраторов."""
    db_source = db.query(NewsSource).filter(NewsSource.id == source_id).first()
    if not db_source:
        raise NotFoundError("NewsSource", source_id)

    db.delete(db_source)
    db.commit()
    return None


# === ПР-10: RSS-загрузка (ПР-13: защита) ===

class RssArticle(BaseModel):
    title: str
    url: str
    published_at: str
    content: Optional[str] = None
    category: Optional[str] = None


class RssBatchRequest(BaseModel):
    articles: List[RssArticle]


@router.post("/{source_id}/rss-batch", status_code=201, summary="Атомарная загрузка пачки статей из RSS")
def rss_batch(
    source_id: str,
    req: RssBatchRequest,
    current_user: UserModel = Depends(require_role("admin")),
    db: Session = Depends(get_db),
):
    """
    Загружает пачку статей, игнорируя дубликаты URL.
    Только для администраторов — загрузка RSS влияет на контент системы.
    """
    try:
        source_uuid = uuid.UUID(source_id)
    except ValueError:
        raise BusinessValidationError("id", "Invalid UUID format")

    articles_data = [a.model_dump() for a in req.articles]
    result = fetch_rss_batch(db, source_uuid, articles_data)
    return result