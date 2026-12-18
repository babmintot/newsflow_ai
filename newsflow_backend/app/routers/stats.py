from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.models.user import User
from app.models.news_article import NewsArticle
from app.models.news_source import NewsSource

# === ПР-13: Импорты для JWT-аутентификации ===
from app.core.dependencies import get_current_user, require_role
from app.models.user import User as UserModel

router = APIRouter(prefix="/stats", tags=["statistics"])


@router.get("/general")
def general_stats(
    current_user: UserModel = Depends(require_role("analyst")),  # ← ПР-13
    db: Session = Depends(get_db),
):
    """Общая статистика. Только для аналитиков и администраторов."""
    total_users = db.query(func.count(User.id)).scalar()
    total_articles = db.query(func.count(NewsArticle.id)).scalar()
    total_sources = db.query(func.count(NewsSource.id)).scalar()

    users_by_role = db.query(
        User.role,
        func.count(User.id).label('count')
    ).group_by(User.role).all()

    articles_by_category = db.query(
        NewsArticle.category,
        func.count(NewsArticle.id).label('count')
    ).group_by(NewsArticle.category).all()

    blocked_articles = db.query(func.count(NewsArticle.id)).filter(
        NewsArticle.is_blocked == True
    ).scalar()

    return {
        "total_users": total_users,
        "total_articles": total_articles,
        "total_sources": total_sources,
        "blocked_articles": blocked_articles,
        "users_by_role": [
            {"role": r.role, "count": r.count} for r in users_by_role
        ],
        "articles_by_category": [
            {"category": c.category, "count": c.count} for c in articles_by_category
        ],
    }


@router.get("/articles/top-sources")
def top_sources(
    limit: int = Query(5, ge=1, le=20),
    current_user: UserModel = Depends(require_role("analyst")),  # ← ПР-13
    db: Session = Depends(get_db),
):
    """Топ-N источников по количеству статей. Только для аналитиков и администраторов."""
    results = db.query(
        NewsSource.name,
        func.count(NewsArticle.id).label('article_count')
    ).join(NewsArticle).group_by(NewsSource.name).order_by(
        func.count(NewsArticle.id).desc()
    ).limit(limit).all()

    return [
        {"source_name": r.name, "article_count": r.article_count}
        for r in results
    ]


@router.get("/users/activity")
def user_activity(
    current_user: UserModel = Depends(require_role("analyst")),  # ← ПР-13
    db: Session = Depends(get_db),
):
    """Активность пользователей по дням регистрации. Только для аналитиков и администраторов."""
    results = db.query(
        func.date_trunc('day', User.created_at).label('date'),
        func.count(User.id).label('count')
    ).group_by('date').order_by('date').all()

    return [
        {"date": r.date.strftime('%Y-%m-%d'), "new_users": r.count}
        for r in results
    ]