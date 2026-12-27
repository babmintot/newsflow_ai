from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

# === 1. Импорты роутеров ===
from app.routers import users_router, news_sources_router, news_articles_router, stats_router
from app.routers.auth import router as auth_router  # ← ДОБАВЛЕНО
from app.reports.router import router as reports_router

# === 2. Импорты БД и моделей ===
from app.database import engine, Base
from app.models import *  # импортируем все модели, чтобы Base.metadata о них знал

# === 3. Импорт исключений (один раз, все вместе) ===
from app.exceptions import (
    NotFoundError,
    ConflictError,
    BusinessValidationError,
    BusinessError,
)

# === 4. Создание таблиц при запуске (только для разработки!) ===
Base.metadata.create_all(bind=engine)

# === 5. СОЗДАНИЕ ПРИЛОЖЕНИЯ app (обязательно ДО include_router!) ===
app = FastAPI(
    title="NewsFlow AI API",
    description="REST API для системы персонализированных новостей",
    version="3.0.0",
)

# === 6. CORS ===
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        "http://localhost",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# === 7. Глобальные обработчики исключений ===

@app.exception_handler(NotFoundError)
async def not_found_handler(request: Request, exc: NotFoundError):
    return JSONResponse(
        status_code=404,
        content={
            "detail": str(exc),
            "error_code": "NOT_FOUND",
            "entity": exc.entity,
            "id": str(exc.id),
        },
    )

@app.exception_handler(ConflictError)
async def conflict_handler(request: Request, exc: ConflictError):
    return JSONResponse(
        status_code=409,
        content={
            "detail": exc.message,
            "error_code": "CONFLICT",
            "field": exc.field,
        },
    )

@app.exception_handler(BusinessValidationError)
async def validation_error_handler(request: Request, exc: BusinessValidationError):
    return JSONResponse(
        status_code=400,
        content={
            "detail": exc.message,
            "error_code": "VALIDATION_ERROR",
            "field": exc.field,
        },
    )

@app.exception_handler(BusinessError)
async def business_error_handler(request: Request, exc: BusinessError):
    return JSONResponse(
        status_code=400,
        content={
            "detail": exc.message,
            "error_code": exc.code,
        },
    )

# === 8. ПОДКЛЮЧЕНИЕ РОУТЕРОВ (после создания app!) ===
app.include_router(auth_router)  # ← ДОБАВЛЕНО (первым — для Swagger Authorize)
app.include_router(users_router)
app.include_router(news_sources_router)
app.include_router(news_articles_router)
app.include_router(stats_router)
app.include_router(reports_router)

# === 9. Корневые эндпоинты ===

@app.get("/")
def read_root():
    return {"message": "NewsFlow AI API v3.0 with reports"}

@app.get("/health")
def health_check():
    return {"status": "ok"}