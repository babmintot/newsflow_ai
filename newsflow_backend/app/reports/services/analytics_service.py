from typing import Optional, List, Dict, Any
from datetime import datetime, timedelta, date
from sqlalchemy import func, extract
from sqlalchemy.orm import Session

from app.models.news_article import NewsArticle
from app.models.news_source import NewsSource
from app.models.user import User
from app.models.user_interaction import UserInteraction
from app.models.user_interest import UserInterest
from app.models.interest_tag import InterestTag


class AnalyticsService:
    def __init__(self, db: Session):
        self.db = db

    def articles_by_category(self, date_from: Optional[str] = None, date_to: Optional[str] = None):
        query = self.db.query(
            NewsArticle.category,
            func.count(NewsArticle.id).label('count')
        )

        if date_from:
            query = query.filter(NewsArticle.published_at >= date_from)
        if date_to:
            query = query.filter(NewsArticle.published_at <= date_to)

        results = query.group_by(
            NewsArticle.category
        ).order_by(
            func.count(NewsArticle.id).desc()
        ).all()

        return [
            {
                'category': r.category,
                'count': r.count
            }
            for r in results
        ]

    def interactions_by_action(self):
        results = self.db.query(
            UserInteraction.action,
            func.count(UserInteraction.id).label('count'),
        ).group_by(
            UserInteraction.action
        ).order_by(
            func.count(UserInteraction.id).desc()
        ).all()
        return [{'action': r.action, 'count': r.count} for r in results]

    def users_by_role(self):
        results = self.db.query(
            User.role,
            func.count(User.id).label('count'),
        ).group_by(
            User.role
        ).all()
        return [{'role': r.role, 'count': r.count} for r in results]

    def top_sources(self, limit: int = 10, date_from: Optional[str] = None, date_to: Optional[str] = None):
        query = self.db.query(
            NewsSource.name.label('source'),
            func.count(NewsArticle.id).label('article_count')
        ).join(
            NewsArticle, NewsArticle.source_id == NewsSource.id
        )

        if date_from:
            query = query.filter(NewsArticle.published_at >= date_from)
        if date_to:
            query = query.filter(NewsArticle.published_at <= date_to)

        results = query.group_by(
            NewsSource.name
        ).order_by(
            func.count(NewsArticle.id).desc()
        ).limit(limit).all()

        return [
            {
                'source': r.source,
                'article_count': r.article_count
            }
            for r in results
        ]

    def activity_by_date(self, period: str = 'month'):
        now = datetime.utcnow()
        if period == 'year':
            date_from = now - timedelta(days=365)
            group_by = extract('month', User.created_at)
        else:
            date_from = now - timedelta(days=30)
            group_by = func.date(User.created_at)

        results = self.db.query(
            group_by.label('period'),
            func.count(User.id).label('count'),
        ).filter(
            User.created_at >= date_from
        ).group_by(
            group_by
        ).order_by(
            group_by
        ).all()
        return [{'period': str(r.period), 'count': r.count} for r in results]