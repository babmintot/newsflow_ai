# app/routers/news_articles.py

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional
import uuid
from datetime import datetime, date, time  # <-- ДОБАВЛЕНО: date и time для парсинга дат

from app.database import get_db
from app.models.news_article import NewsArticle
from app.models.news_source import NewsSource
from app.schemas.news_article import NewsArticleCreate, NewsArticleUpdate, NewsArticleResponse
from app.schemas.pagination import PaginatedResponse
from app.exceptions import NotFoundError, ConflictError, BusinessValidationError

router = APIRouter(prefix="/articles", tags=["articles"])

ALLOWED_SORT_FIELDS = {"id", "title", "published_at", "fetched_at", "category"}


@router.post("/", response_model=NewsArticleResponse, status_code=201)
def create_article(article: NewsArticleCreate, db: Session = Depends(get_db)):
    source = db.query(NewsSource).filter(NewsSource.id == article.source_id).first()
    if not source:
        raise NotFoundError("NewsSource", str(article.source_id))
    
    existing = db.query(NewsArticle).filter(NewsArticle.url == article.url).first()
    if existing:
        raise ConflictError("url", "Article with this URL already exists")
    
    db_article = NewsArticle(
        id=uuid.uuid4(),
        source_id=article.source_id,
        title=article.title,
        content=article.content,
        url=article.url,
        published_at=article.published_at,
        category=article.category,
        fetched_at=datetime.utcnow()
    )
    db.add(db_article)
    db.commit()
    db.refresh(db_article)
    return db_article


@router.get("/", response_model=PaginatedResponse[NewsArticleResponse])
def get_articles(
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=100),
    sort_by: str = Query("published_at"),
    sort_order: str = Query("desc", pattern="^(asc|desc)$"),
    # ФИЛЬТРЫ
    category: Optional[str] = Query(None, description="Фильтр по категории"),
    is_blocked: Optional[bool] = Query(None, description="Фильтр по блокировке"),
    source_id: Optional[str] = Query(None, description="Фильтр по источнику (UUID)"),
    # <-- ДОБАВЛЕНО: Фильтры по дате
    published_after: Optional[str] = Query(None, description="Дата публикации от (YYYY-MM-DD)"),
    published_before: Optional[str] = Query(None, description="Дата публикации до (YYYY-MM-DD)"),
    # ПОИСК
    search: Optional[str] = Query(None, min_length=2, description="Поиск по title или content"),
    db: Session = Depends(get_db)
):
    if sort_by not in ALLOWED_SORT_FIELDS:
        raise BusinessValidationError("sort_by", f"Invalid sort field. Allowed: {ALLOWED_SORT_FIELDS}")
    
    query = db.query(NewsArticle)
    
    # 1. ФИЛЬТРАЦИЯ
    if category:
        query = query.filter(NewsArticle.category == category)
    if is_blocked is not None:
        query = query.filter(NewsArticle.is_blocked == is_blocked)
    if source_id:
        query = query.filter(NewsArticle.source_id == source_id)
    
    # <-- ДОБАВЛЕНО: Логика фильтрации по датам
    if published_after:
        # Преобразуем 'YYYY-MM-DD' в datetime (начало дня: 00:00:00)
        dt_after = datetime.combine(date.fromisoformat(published_after), time.min)
        query = query.filter(NewsArticle.published_at >= dt_after)
        
    if published_before:
        # Преобразуем 'YYYY-MM-DD' в datetime (конец дня: 23:59:59), чтобы включить весь день
        dt_before = datetime.combine(date.fromisoformat(published_before), time.max)
        query = query.filter(NewsArticle.published_at <= dt_before)
    
    # 2. ПОИСК (ILIKE по title и content)
    if search:
        search_pattern = f"%{search}%"
        query = query.filter(
            (NewsArticle.title.ilike(search_pattern)) |
            (NewsArticle.content.ilike(search_pattern))
        )
    
    # 3. МЕТАДАННЫЕ
    total = query.count()
    total_pages = (total + per_page - 1) // per_page if per_page > 0 else 0
    
    # 4. СОРТИРОВКА
    sort_column = getattr(NewsArticle, sort_by)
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


@router.get("/{article_id}", response_model=NewsArticleResponse)
def get_article(article_id: str, db: Session = Depends(get_db)):
    article = db.query(NewsArticle).filter(NewsArticle.id == article_id).first()
    if not article:
        raise NotFoundError("NewsArticle", article_id)
    return article


@router.put("/{article_id}", response_model=NewsArticleResponse)
def update_article(article_id: str, article: NewsArticleUpdate, db: Session = Depends(get_db)):
    db_article = db.query(NewsArticle).filter(NewsArticle.id == article_id).first()
    if not db_article:
        raise NotFoundError("NewsArticle", article_id)
    
    update_data = article.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_article, key, value)
    
    db.commit()
    db.refresh(db_article)
    return db_article


@router.patch("/{article_id}", response_model=NewsArticleResponse)
def partial_update_article(article_id: str, article: NewsArticleUpdate, db: Session = Depends(get_db)):
    db_article = db.query(NewsArticle).filter(NewsArticle.id == article_id).first()
    if not db_article:
        raise NotFoundError("NewsArticle", article_id)
    
    update_data = article.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_article, key, value)
    
    db.commit()
    db.refresh(db_article)
    return db_article


@router.delete("/{article_id}", status_code=204)
def delete_article(article_id: str, db: Session = Depends(get_db)):
    db_article = db.query(NewsArticle).filter(NewsArticle.id == article_id).first()
    if not db_article:
        raise NotFoundError("NewsArticle", article_id)
    
    db.delete(db_article)
    db.commit()
    return None

# ==========================================
# НОВЫЕ ЭНДПОИНТЫ ДЛЯ ПР-10 (Добавить в конец файла)
# ==========================================
import uuid
from pydantic import BaseModel
from app.services.interaction_service import record_interaction
from app.services.moderation_service import block_article, unblock_article

class InteractionRequest(BaseModel):
    user_id: str
    action: str

class BlockRequest(BaseModel):
    admin_id: str

@router.post("/{article_id}/interactions", status_code=201, summary="Запись взаимодействия (лайк, просмотр и т.д.)")
def create_interaction(article_id: str, req: InteractionRequest, db: Session = Depends(get_db)):
    """Запись взаимодействия с пессимистичной блокировкой"""
    try:
        user_uuid = uuid.UUID(req.user_id)
        article_uuid = uuid.UUID(article_id)
    except ValueError:
        raise BusinessValidationError("id", "Invalid UUID format")

    interaction = record_interaction(db, user_uuid, article_uuid, req.action)
    return {"detail": "Interaction recorded successfully", "action": req.action, "id": str(interaction.id)}


@router.post("/{article_id}/block", status_code=200, summary="Блокировка статьи администратором")
def block_article_endpoint(article_id: str, req: BlockRequest, db: Session = Depends(get_db)):
    """Блокировка статьи с оптимистичной блокировкой (retry)"""
    try:
        article_uuid = uuid.UUID(article_id)
        admin_uuid = uuid.UUID(req.admin_id)
    except ValueError:
        raise BusinessValidationError("id", "Invalid UUID format")

    article = block_article(db, article_uuid, admin_uuid)
    return {"detail": "Article blocked successfully", "id": str(article.id)}


@router.post("/{article_id}/unblock", status_code=200, summary="Разблокировка статьи администратором")
def unblock_article_endpoint(article_id: str, req: BlockRequest, db: Session = Depends(get_db)):
    """Разблокировка статьи с оптимистичной блокировкой (retry)"""
    try:
        article_uuid = uuid.UUID(article_id)
        admin_uuid = uuid.UUID(req.admin_id)
    except ValueError:
        raise BusinessValidationError("id", "Invalid UUID format")

    article = unblock_article(db, article_uuid, admin_uuid)
    return {"detail": "Article unblocked successfully", "id": str(article.id)}