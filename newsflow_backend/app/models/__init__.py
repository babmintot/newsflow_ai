from app.models.user import User
from app.models.news_source import NewsSource
from app.models.interest_tag import InterestTag
from app.models.news_article import NewsArticle
from app.models.user_interest import UserInterest
from app.models.user_interaction import UserInteraction
from app.models.article_tag import ArticleTag

__all__ = [
    "User", "NewsSource", "InterestTag", "NewsArticle",
    "UserInterest", "UserInteraction", "ArticleTag"
]