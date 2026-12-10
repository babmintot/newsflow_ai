# NewsFlow AI

Веб-сервис для автоматического сбора, ИИ-классификации и персонализированной подачи новостного контента.

## Назначение

- Автоматический парсинг RSS-лент каждые 15 минут
- ИИ-классификация статей по темам (точность ≥85%)
- Формирование персональной ленты на основе интересов пользователя
- Модерация контента, аналитика, экспорт отчётов

## 🛠 Стек технологий

### Backend
Python 3.11 · FastAPI 0.104.1 · SQLAlchemy 2.0.23 · PostgreSQL 16 · Pydantic 2.5.2 · fpdf2 · xlsxwriter · pytest

### Frontend
React 18+ · TypeScript · Vite · React Router · Axios · Recharts · CSS Modules

## Структура проекта

```
newsflow_ai/
├── newsflow_backend/       # FastAPI-сервер
│   ├── app/
│   │   ├── models/         # ORM-модели (7 сущностей)
│   │   ├── routers/        # CRUD + аналитика
│   │   ├── schemas/        # Pydantic-схемы
│   │   ├── services/       # Бизнес-логика, транзакции
│   │   ├── reports/        # Модуль отчётов (ПР-11)
│   │   └── main.py
│   ├── tests/              # pytest (8 unit-тестов)
│   └── requirements.txt
│
├── newsflow_frontend/      # React SPA
│   ├── src/
│   │   ├── api/            # Axios-клиенты
│   │   ├── components/     # UI + common + reports
│   │   ├── pages/          # Dashboard, Reports, Users, Sources, Articles
│   │   ├── hooks/          # useDebounce
│   │   ├── types/          # TS-интерфейсы
│   │   └── utils/          # fmtNum, downloadBlob, apiErrorHandler
│   └── package.json
│
└── README.md
```

## Быстрый старт

### Backend

```bash
cd newsflow_backend
python -m venv venv
venv\Scripts\activate          # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Swagger-документация: http://localhost:8000/docs

### Frontend

```bash
cd newsflow_frontend
npm install
npm run dev
```

Приложение: http://localhost:5173

## Выполненные практические работы

| № | Тема | Результат |
|---|------|-----------|
| ПР-3 | Backend + ORM | 7 моделей, связи, CASCADE |
| ПР-4 | CRUD API | 18 эндпоинтов, Pydantic, Swagger |
| ПР-5 | Пагинация + сортировка | page/per_page, метаданные, белый список полей |
| ПР-6 | Фильтрация + статистика | ILIKE-поиск, GROUP BY, 3 аналитических эндпоинта |
| ПР-7 | Frontend-инициализация | Vite + React + TS + Router + UI-компоненты |
| ПР-8 | Интеграция Frontend ↔ Backend | CRUD-формы, Axios, Toast-уведомления |
| ПР-9 | Клиентская фильтрация | Debounce 500 мс, URL-синхронизация, chips |
| ПР-10 | Транзакции + блокировки | Пессимистичные/оптимистичные, pytest (8 тестов) |
| ПР-11 | Модуль отчётов (Backend) | 12 эндпоинтов, CSV/Excel/PDF, EXPLAIN ANALYZE |
| ПР-12 | Frontend для отчётов | Дашборд с Recharts, фильтры по датам, Blob-экспорт |

## Роли пользователей (RBAC)

- **Reader** — просмотр ленты, лайки/дизлайки, настройка интересов
- **Admin** — управление источниками, модерация, аналитика
- **Analyst** — экспорт отчётов, настройка рекомендательной модели

## Следующий этап

ПР-13: JWT-аутентификация + OAuth2 + защищённые маршруты.
