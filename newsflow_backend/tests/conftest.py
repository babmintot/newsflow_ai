import pytest
import uuid
from datetime import datetime
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.database import Base
from app.models.user import User
from app.models.news_article import NewsArticle
from app.models.news_source import NewsSource
from app.models.interest_tag import InterestTag
from app.models.article_tag import ArticleTag

SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(scope="function")
def db():
    Base.metadata.create_all(bind=engine)
    session = TestingSessionLocal()
    yield session
    session.close()
    Base.metadata.drop_all(bind=engine)

@pytest.fixture
def sample_user(db):
    user = User(id=uuid.uuid4(), username="testuser", email="test@test.com", password_hash="hash", role="reader")
    db.add(user)
    db.commit()
    return user

@pytest.fixture
def sample_source(db):
    source = NewsSource(id=uuid.uuid4(), name="Test Source", url="https://test.com", is_active=True)
    db.add(source)
    db.commit()
    return source

@pytest.fixture
def sample_article(db, sample_source):
    article = NewsArticle(
        id=uuid.uuid4(), 
        source_id=sample_source.id, 
        title="Test Article",
        url="https://test.com/article", 
        published_at=datetime(2024, 1, 1, 0, 0, 0)  # <-- Важно: объект datetime, а не строка
    )
    db.add(article)
    db.commit()
    return article

@pytest.fixture
def sample_tag(db):
    tag = InterestTag(id=uuid.uuid4(), name="ai")
    db.add(tag)
    db.commit()
    return tag