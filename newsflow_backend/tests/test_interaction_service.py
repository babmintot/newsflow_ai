import pytest
from app.models.article_tag import ArticleTag
from app.models.user_interest import UserInterest
from app.models.user_interaction import UserInteraction
from app.services.interaction_service import record_interaction
from app.exceptions import InvalidActionError, UserCannotInteractError

def test_record_interaction_success(db, sample_user, sample_article, sample_tag):
    db.add(ArticleTag(article_id=sample_article.id, tag_id=sample_tag.id))
    db.commit()

    interaction = record_interaction(db, sample_user.id, sample_article.id, "like")

    assert interaction.action == "like"
    assert interaction.user_id == sample_user.id

    interest = db.query(UserInterest).filter(
        UserInterest.user_id == sample_user.id, UserInterest.tag_id == sample_tag.id
    ).first()
    assert interest is not None
    assert interest.weight == 0.10

def test_record_interaction_invalid_action(db, sample_user, sample_article):
    with pytest.raises(InvalidActionError):
        record_interaction(db, sample_user.id, sample_article.id, "hacker_action")

    count = db.query(UserInteraction).filter(UserInteraction.user_id == sample_user.id).count()
    assert count == 0

def test_record_interaction_blocked_article(db, sample_user, sample_article):
    sample_article.is_blocked = True
    db.commit()

    with pytest.raises(UserCannotInteractError):
        record_interaction(db, sample_user.id, sample_article.id, "like")

def test_record_interaction_dislike_reduces_weight(db, sample_user, sample_article, sample_tag):
    db.add(ArticleTag(article_id=sample_article.id, tag_id=sample_tag.id))
    db.commit()

    record_interaction(db, sample_user.id, sample_article.id, "like")
    interest = db.query(UserInterest).filter_by(user_id=sample_user.id, tag_id=sample_tag.id).first()
    assert interest.weight == 0.10

    record_interaction(db, sample_user.id, sample_article.id, "dislike")
    db.refresh(interest)
    assert interest.weight == 0.0
