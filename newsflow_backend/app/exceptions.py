# app/exceptions.py

class NotFoundError(Exception):
    """Запись не найдена"""
    def __init__(self, entity: str, id: str):
        self.entity = entity
        self.id = id
        super().__init__(f"{entity} with id {id} not found")


class ConflictError(Exception):
    """Конфликт данных (дубликат)"""
    def __init__(self, field: str, message: str):
        self.field = field
        self.message = message
        super().__init__(message)


class BusinessValidationError(Exception):
    """Ошибка валидации бизнес-логики"""
    def __init__(self, field: str, message: str):
        self.field = field
        self.message = message
        super().__init__(message)

 # ===== НОВЫЕ ИСКЛЮЧЕНИЯ ДЛЯ ПР-10 =====

class BusinessError(Exception):
    """Базовый класс для бизнес-ошибок (400)"""
    def __init__(self, message: str, code: str = "BUSINESS_ERROR"):
        self.message = message
        self.code = code
        super().__init__(message)


class InvalidActionError(BusinessError):
    def __init__(self, action: str):
        super().__init__(
            f"Invalid interaction action: '{action}'. Allowed: view, like, dislike, share, save",
            code="INVALID_ACTION"
        )


class ArticleAlreadyBlockedError(BusinessError):
    def __init__(self, article_id: str):
        super().__init__(
            f"Article {article_id} is already blocked",
            code="ARTICLE_ALREADY_BLOCKED"
        )


class ArticleNotBlockedError(BusinessError):
    def __init__(self, article_id: str):
        super().__init__(
            f"Article {article_id} is not blocked",
            code="ARTICLE_NOT_BLOCKED"
        )


class UserCannotInteractError(BusinessError):
    def __init__(self):
        super().__init__(
            "Cannot interact with a blocked article",
            code="BLOCKED_ARTICLE_INTERACTION"
        )


class OptimisticLockError(BusinessError):
    """Оптимистичная блокировка: данные изменились между чтением и записью"""
    def __init__(self, entity: str):
        super().__init__(
            f"{entity} was modified by another transaction. Please retry.",
            code="OPTIMISTIC_LOCK_ERROR"
        )


class InactiveSourceError(BusinessError):
    def __init__(self, source_id: str):
        super().__init__(
            f"Source {source_id} is inactive, cannot fetch articles",
            code="INACTIVE_SOURCE"
        )