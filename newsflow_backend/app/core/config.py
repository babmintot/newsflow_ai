from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # JWT
    SECRET_KEY: str  # ← БЕЗ значения по умолчанию, читается из .env
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    # Database
    DATABASE_URL: str  # ← тоже из .env

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()