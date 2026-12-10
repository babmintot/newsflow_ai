# app/services/rss_fetch_service.py
import logging
import uuid
from datetime import datetime
from sqlalchemy.orm import Session
from sqlalchemy.dialects.postgresql import insert as pg_insert
from app.models.news_article import NewsArticle
from app.models.news_source import NewsSource
from app.exceptions import NotFoundError, BusinessError, InactiveSourceError

logger = logging.getLogger("newsflow.rss")

def fetch_rss_batch(db: Session, source_id: uuid.UUID, articles: list[dict]) -> dict:
    source = db.query(NewsSource).filter(NewsSource.id == source_id).first()
    if not source:
        raise NotFoundError("NewsSource", str(source_id))

    if not source.is_active:
        raise InactiveSourceError(str(source_id))

    inserted_count = 0
    skipped_count = 0

    try:
        for art in articles:
            # ON CONFLICT DO NOTHING защищает от дубликатов по уникальному полю url
            stmt = pg_insert(NewsArticle).values(
                id=uuid.uuid4(),
                source_id=source_id,
                title=art["title"],
                url=art["url"],
                content=art.get("content"),
                published_at=art["published_at"],
                fetched_at=datetime.utcnow(),
                category=art.get("category"),
            ).on_conflict_do_nothing(index_elements=["url"])

            result = db.execute(stmt)
            if result.rowcount > 0:
                inserted_count += 1
            else:
                skipped_count += 1

        # Обновляем счетчик в той же транзакции
        source.articles_count = (source.articles_count or 0) + inserted_count

        db.commit()
        logger.info(f"RSS batch: {inserted_count} inserted, {skipped_count} skipped")
        return {"inserted": inserted_count, "skipped": skipped_count}

    except Exception as e:
        db.rollback()
        logger.error(f"RSS batch failed: {e}")
        raise BusinessError(f"Failed to fetch RSS batch: {str(e)}")