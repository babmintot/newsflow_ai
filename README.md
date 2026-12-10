# NewsFlow AI

Веб-сервис для автоматического сбора, ИИ-классификации и персонализированной подачи новостного контента.

## Назначение

- Автоматический парсинг RSS-лент каждые 15 минут
- ИИ-классификация статей по темам (точность ≥85%)
- Формирование персональной ленты на основе интересов пользователя
- Модерация контента, аналитика, экспорт отчётов

## Стек технологий

### Backend
Python 3.11 · FastAPI 0.104.1 · SQLAlchemy 2.0.23 · PostgreSQL 16 · Pydantic 2.5.2 · fpdf2 · xlsxwriter · pytest

### Frontend
React 18+ · TypeScript · Vite · React Router · Axios · Recharts · CSS Modules

## Структура проекта


newsflow_ai/
├── backend/ # FastAPI-сервер
│ ├── app/
│ │ ├── models/ # ORM-модели (7 сущностей)
│ │ ├── routers/ # CRUD + аналитика
│ │ ├── schemas/ # Pydantic-схемы
│ │ ├── services/ # Бизнес-логика, транзакции
│ │ ├── reports/ # Модуль отчётов (ПР-11)
│ │ └── main.py
│ ├── tests/ # pytest (8 unit-тестов)
│ └── requirements.txt
│
├── frontend/ # React SPA
│ ├── src/
│ │ ├── api/ # Axios-клиенты
│ │ ├── components/ # UI + common + reports
│ │ ├── pages/ # Dashboard, Reports, Users, Sources, Articles
│ │ ├── hooks/ # useDebounce
│ │ ├── types/ # TS-интерфейсы
│ │ └── utils/ # fmtNum, downloadBlob, apiErrorHandler
│ └── package.json
│
└── README.md

## Запуск проекта

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

Swagger-документация: http://localhost:8000/docs

frontend

cd frontend
npm install
npm run dev