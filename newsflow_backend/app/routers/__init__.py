# app/routers/__init__.py

from app.routers.users import router as users_router
from app.routers.news_sources import router as news_sources_router
from app.routers.news_articles import router as news_articles_router
from app.routers.stats import router as stats_router  # ← ДОБАВЛЕНО

__all__ = ["users_router", "news_sources_router", "news_articles_router", "stats_router"]