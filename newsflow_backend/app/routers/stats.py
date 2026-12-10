# app/routers/stats.py

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List

from app.database import get_db
from app.models.user import User
from app.models.news_article import NewsArticle
from app.models.news_source import NewsSource

router = APIRouter(prefix="/stats", tags=["statistics"])


@router.get("/general")
def general_stats(db: Session = Depends(get_db)):
    """
    Общая статистика по всем сущностям
    """
    total_users = db.query(func.count(User.id)).scalar()
    total_articles = db.query(func.count(NewsArticle.id)).scalar()
    total_sources = db.query(func.count(NewsSource.id)).scalar()
    
    # Группировка по ролям пользователей (GROUP BY)
    users_by_role = db.query(
        User.role,
        func.count(User.id).label('count')
    ).group_by(User.role).all()
    
    # Группировка по категориям статей (GROUP BY)
    articles_by_category = db.query(
        NewsArticle.category,
        func.count(NewsArticle.id).label('count')
    ).group_by(NewsArticle.category).all()
    
    # Количество заблокированных статей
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
        ]
    }


@router.get("/articles/top-sources")
def top_sources(limit: int = Query(5, ge=1, le=20), db: Session = Depends(get_db)):
    """
    Топ-N источников по количеству статей
    Использует JOIN + GROUP BY + ORDER BY COUNT DESC + LIMIT
    """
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
def user_activity(db: Session = Depends(get_db)):
    """
    Активность пользователей по датам регистрации
    Использует date_trunc для группировки по дням
    """
    results = db.query(
        func.date_trunc('day', User.created_at).label('date'),
        func.count(User.id).label('count')
    ).group_by('date').order_by('date').all()
    
    return [
        {"date": r.date.strftime('%Y-%m-%d'), "new_users": r.count}
        for r in results
    ]