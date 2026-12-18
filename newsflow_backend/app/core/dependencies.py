from fastapi import Depends, HTTPException, Security, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.core.config import settings
from app.core.security import decode_token

# Схема получения токена из заголовка Authorization: Bearer <token>
# tokenUrl указывает, где клиент может получить токен (для Swagger UI)
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login/form")


def get_current_user(
    token: str = Security(oauth2_scheme),  # ← ИСПРАВЛЕНО: Depends → Security
    db: Session = Depends(get_db),
) -> User:
    """
    Извлекает текущего пользователя из JWT токена.
    Используется как зависимость в защищённых эндпоинтах.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Не удалось проверить учётные данные",
        headers={"WWW-Authenticate": "Bearer"},
    )

    # 1. Декодируем токен
    payload = decode_token(token)
    if payload is None:
        raise credentials_exception

    # 2. Извлекаем username из payload (поле 'sub' — стандарт JWT)
    username: str = payload.get("sub")
    if username is None:
        raise credentials_exception

    # 3. Ищем пользователя в БД
    user = db.query(User).filter(User.username == username).first()
    if user is None:
        raise credentials_exception

    # 4. Проверяем, что пользователь активен
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Аккаунт заблокирован",
        )

    return user


def require_role(required_role: str):
    """
    Создаёт зависимость для проверки роли с иерархией.
    Иерархия: admin (2) > analyst (1) > reader (0)
    """
    role_hierarchy = {
        "reader": 0,
        "analyst": 1,
        "admin": 2,
    }

    def role_checker(current_user: User = Security(get_current_user)) -> User:
        # ↑ ИСПРАВЛЕНО: Depends → Security
        user_level = role_hierarchy.get(current_user.role, 0)
        required_level = role_hierarchy.get(required_role, 0)

        if user_level < required_level:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Требуется роль '{required_role}' или выше. "
                       f"Ваша роль: '{current_user.role}'",
            )
        return current_user

    return role_checker


def require_exact_role(required_role: str):
    """
    Строгая проверка роли (без иерархии).
    Только точное совпадение.
    """
    def role_checker(current_user: User = Security(get_current_user)) -> User:
        # ↑ ИСПРАВЛЕНО: Depends → Security
        if current_user.role != required_role:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Требуется роль '{required_role}'. "
                       f"Ваша роль: '{current_user.role}'",
            )
        return current_user

    return role_checker