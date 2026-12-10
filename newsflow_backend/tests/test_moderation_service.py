import pytest
import uuid
from app.models.user import User
from app.services.moderation_service import block_article, unblock_article
from app.exceptions import ArticleAlreadyBlockedError, ArticleNotBlockedError

def _make_admin(db):
    admin = User(id=uuid.uuid4(), username="admin", email="admin@test.com", password_hash="hash", role="admin")
    db.add(admin)
    db.commit()
    return admin

def test_block_article_success(db, sample_article):
    admin = _make_admin(db)
    article = block_article(db, sample_article.id, admin.id)

    assert article.is_blocked is True
    assert article.blocked_by == admin.id
    assert article.blocked_at is not None

def test_block_already_blocked_article(db, sample_article):
    admin = _make_admin(db)
    block_article(db, sample_article.id, admin.id)

    with pytest.raises(ArticleAlreadyBlockedError):
        block_article(db, sample_article.id, admin.id)

def test_unblock_article(db, sample_article):
    admin = _make_admin(db)
    block_article(db, sample_article.id, admin.id)
    article = unblock_article(db, sample_article.id, admin.id)

    assert article.is_blocked is False
    assert article.blocked_by is None

def test_unblock_not_blocked_article(db, sample_article):
    admin = _make_admin(db)

    with pytest.raises(ArticleNotBlockedError):
        unblock_article(db, sample_article.id, admin.id)
