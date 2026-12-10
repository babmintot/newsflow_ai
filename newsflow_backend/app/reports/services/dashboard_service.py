from sqlalchemy import func
from sqlalchemy.orm import Session
from app.models.user import User
from app.models.news_article import NewsArticle
from app.models.news_source import NewsSource
from app.models.user_interaction import UserInteraction
from app.models.user_interest import UserInterest
from datetime import datetime, timedelta


class DashboardService:
    def __init__(self, db: Session):
        self.db = db

    def get_kpi_summary(self, period: str = 'month'):
        now = datetime.utcnow()
        if period == 'week':
            date_from = now - timedelta(days=7)
        elif period == 'year':
            date_from = now - timedelta(days=365)
        else:
            date_from = now - timedelta(days=30)

        total_users = self.db.query(func.count(User.id)).scalar() or 0
        total_articles = self.db.query(func.count(NewsArticle.id)).scalar() or 0
        active_sources = self.db.query(func.count(NewsSource.id)).filter(
            NewsSource.is_active == True
        ).scalar() or 0
        interactions_period = self.db.query(func.count(UserInteraction.id)).filter(
            UserInteraction.created_at >= date_from
        ).scalar() or 0
        avg_interest = self.db.query(func.avg(UserInterest.weight)).scalar() or 0
        blocked_articles = self.db.query(func.count(NewsArticle.id)).filter(
            NewsArticle.is_blocked == True
        ).scalar() or 0

        return {
            'total_users': total_users,
            'total_articles': total_articles,
            'active_sources': active_sources,
            'interactions_period': interactions_period,
            'avg_interest_weight': round(float(avg_interest), 3),
            'blocked_articles': blocked_articles,
            'period': period,
        }