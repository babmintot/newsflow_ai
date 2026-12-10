# app/services/interaction_service.py
import logging
import uuid
from sqlalchemy.orm import Session
from app.models.user import User
from app.models.news_article import NewsArticle
from app.models.user_interaction import UserInteraction
from app.models.user_interest import UserInterest
from app.models.article_tag import ArticleTag
from app.exceptions import (
    NotFoundError, InvalidActionError, UserCannotInteractError, BusinessError
)

logger = logging.getLogger("newsflow.interactions")

VALID_ACTIONS = {"view", "like", "dislike", "share", "save"}
ACTION_WEIGHTS = {
    "view": 0.05,
    "like": 0.10,
    "dislike": -0.10,
    "share": 0.15,
    "save": 0.20,
}

def record_interaction(
    db: Session,
    user_id: uuid.UUID,
    article_id: uuid.UUID,
    action: str,
) -> UserInteraction:
    # 1. Валидация бизнес-правил ДО начала транзакции
    if action not in VALID_ACTIONS:
        raise InvalidActionError(action)

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise NotFoundError("User", str(user_id))

    article = db.query(NewsArticle).filter(NewsArticle.id == article_id).first()
    if not article:
        raise NotFoundError("NewsArticle", str(article_id))

    if article.is_blocked:
        raise UserCannotInteractError()

    # Получаем теги статьи
    tag_ids = [
        row[0]
        for row in db.query(ArticleTag.tag_id)
        .filter(ArticleTag.article_id == article_id)
        .all()
    ]

    try:
        # 2. ПЕССИМИСТИЧЕСКАЯ БЛОКИРОВКА (SELECT ... FOR UPDATE)
        # Это защищает от race condition при одновременных кликах
        interests = (
            db.query(UserInterest)
            .filter(
                UserInterest.user_id == user_id,
                UserInterest.tag_id.in_(tag_ids),
            )
            .with_for_update() 
            .all()
        )
        interests_by_tag = {i.tag_id: i for i in interests}
        weight_delta = ACTION_WEIGHTS[action]

        # 3. Каскадные изменения в рамках одной транзакции
        interaction = UserInteraction(user_id=user_id, article_id=article_id, action=action)
        db.add(interaction)

        for tag_id in tag_ids:
            interest = interests_by_tag.get(tag_id)
            if interest:
                new_weight = max(0.0, min(1.0, round(interest.weight + weight_delta, 4)))
                interest.weight = new_weight
            else:
                if weight_delta > 0:
                    db.add(UserInterest(user_id=user_id, tag_id=tag_id, weight=min(1.0, weight_delta)))

        # 4. Успешный коммит
        db.commit()
        logger.info(f"Interaction recorded: user={user_id}, article={article_id}, action={action}")
        return interaction

    except Exception as e:
        # 5. Откат при любой ошибке (Побочный эффект НЕ произойдет)
        db.rollback()
        logger.error(f"Transaction rolled back: {e}")
        raise BusinessError(f"Failed to record interaction: {str(e)}")