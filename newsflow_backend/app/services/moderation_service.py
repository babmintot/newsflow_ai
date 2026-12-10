# app/services/moderation_service.py
import logging
import uuid
from datetime import datetime
from sqlalchemy.orm import Session
from sqlalchemy.orm.exc import StaleDataError as SAStaleDataError  # ✅ Надежный импорт для ORM
from app.models.news_article import NewsArticle
from app.models.user import User
from app.exceptions import (
    NotFoundError, ArticleAlreadyBlockedError, ArticleNotBlockedError,
    BusinessError, OptimisticLockError,  # ✅ Используем наше новое имя
)

logger = logging.getLogger("newsflow.moderation")
MAX_RETRIES = 3

def block_article(db: Session, article_id: uuid.UUID, admin_id: uuid.UUID) -> NewsArticle:
    admin = db.query(User).filter(User.id == admin_id).first()
    if not admin:
        raise NotFoundError("User", str(admin_id))

    for attempt in range(1, MAX_RETRIES + 1):
        try:
            article = db.query(NewsArticle).filter(NewsArticle.id == article_id).first()
            if not article:
                raise NotFoundError("NewsArticle", str(article_id))

            if article.is_blocked:
                raise ArticleAlreadyBlockedError(str(article_id))

            # Каскадное обновление полей
            article.is_blocked = True
            article.blocked_by = admin_id
            article.blocked_at = datetime.utcnow()

            # SQLAlchemy сам проверит поле version. Если оно изменилось, будет SAStaleDataError
            db.commit()
            db.refresh(article)
            logger.info(f"Article {article_id} blocked by admin {admin_id}")
            return article

        except SAStaleDataError:
            db.rollback()
            if attempt < MAX_RETRIES:
                logger.warning(f"Optimistic lock conflict, retry {attempt}/{MAX_RETRIES}")
                continue
            # ✅ Выбрасываем наше кастомное бизнес-исключение
            raise OptimisticLockError("NewsArticle")

    raise BusinessError("Failed to block article after retries")


def unblock_article(db: Session, article_id: uuid.UUID, admin_id: uuid.UUID) -> NewsArticle:
    admin = db.query(User).filter(User.id == admin_id).first()
    if not admin:
        raise NotFoundError("User", str(admin_id))

    for attempt in range(1, MAX_RETRIES + 1):
        try:
            article = db.query(NewsArticle).filter(NewsArticle.id == article_id).first()
            if not article:
                raise NotFoundError("NewsArticle", str(article_id))

            if not article.is_blocked:
                raise ArticleNotBlockedError(str(article_id))

            article.is_blocked = False
            article.blocked_by = None
            article.blocked_at = None

            db.commit()
            db.refresh(article)
            return article

        except SAStaleDataError:
            db.rollback()
            if attempt < MAX_RETRIES:
                continue
            raise OptimisticLockError("NewsArticle")

    raise BusinessError("Failed to unblock article after retries")