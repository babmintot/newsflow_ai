# NewsFlow AI

Веб-сервис для автоматического сбора, ИИ-классификации и персонализированной подачи новостного контента.

## Назначение

- Автоматический парсинг RSS-лент каждые 15 минут
- ИИ-классификация статей по темам (точность ≥85%)
- Формирование персональной ленты на основе интересов пользователя
- Модерация контента, аналитика, экспорт отчётов
- JWT-аутентификация с RBAC (reader / analyst / admin)

## Стек технологий

### Backend
Python 3.11 · FastAPI 0.104.1 · SQLAlchemy 2.0.23 · PostgreSQL 16 · Pydantic 2.5.2 · python-jose 3.3.0 · passlib 1.7.4 · bcrypt 4.0.1 · fpdf2 · xlsxwriter · pytest

### Frontend
React 19.3.1 · TypeScript 6.0.3 · Vite 8.3.8 · React Router 7.18.5 · Axios 1.21.1 · Recharts 3.11.3 · Context API · CSS Modules

### Аудит и качество
DBeaver (EXPLAIN ANALYZE) · pip-audit 2.10.1 · npm audit · PowerShell (Invoke-RestMethod)

## Структура проекта


```
newsflow_ai/
├── docker-compose.yml      # Оркестрация: db + app + frontend
├── .env.example            # Шаблон переменных окружения
├── newsflow_backend/       # FastAPI-сервер
│   ├── Dockerfile          # python:3.11-slim (ПР-15)
│   ├── .dockerignore
│   ├── app/
│   │   ├── core/           # Конфиг, security (JWT), dependencies (RBAC)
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
│   ├── Dockerfile          # multi-stage: node:20-alpine → nginx:alpine (ПР-15)
│   ├── nginx.conf          # Прокси /api → app:8000, SPA try_files
│   ├── .dockerignore
│   ├── src/
│   │   ├── api/            # Axios-клиенты
│   │   ├── components/     # UI + common + reports
│   │   ├── contexts/       # AuthContext (JWT), NotificationContext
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
| ПР-13 | JWT-аутентификация + RBAC: bcrypt, OAuth2, иерархия ролей, AuthContext, ProtectedRoute |
| ПР-14 | Аудит безопасности + оптимизация: IDOR, SQLi, XSS, CSRF; индексы; joinedload; pip-audit; npm audit |
| ПР-15 | Контейнеризация Docker | 3 сервиса в compose, nginx-прокси, volume, multi-stage build, персистентность проверена |

Аудит безопасности (ПР-14)

Результаты ручного тестирования

IDOR: утечка email исправлена. Защита: разделение схем UserResponse / UserResponseAdmin

SQL-инъекции: 3 payload → 0 записей, pg_sleep = 0,013 сек. Защита: параметризованные запросы SQLAlchemy

Stored XSS: <script> отображается как текст. Защита: автоэкранирование JSX (0 совпадений dangerouslySetInnerHTML)

CSRF: не требуется. Защита: JWT в Authorization header, CORS не *

Оптимизация производительности

EXPLAIN ANALYZE: Seq Scan → Nested Loop (JOIN), Execution Time 0,042 → 0,024 мс

Индексы: 7 индексов на FK, поля WHERE/ORDER BY, связующую таблицу M:N

N+1: joinedload(NewsArticle.source) — LEFT OUTER JOIN вместо N запросов

Пагинация: per_page ≤ 100 (превышение → 422)

Аудит зависимостей

pip-audit: 54 уязвимости (9 пакетов) → 3 уязвимости (2 пакета). Метод: pip install --upgrade

npm audit: 10 уязвимостей (1 critical, 9 moderate) → 0 vulnerabilities. Метод: npm audit fix

Оставшиеся 3 Python-уязвимости (ecdsa, python-jose) не имеют известных исправлений — приняты как риск для учебного проекта.

Примечание об откате версий

В ходе ПР-14 предпринята попытка обновления FastAPI 0.104.1 → 0.168.1.

Обнаружен breaking change: ошибка AttributeError: 'FieldInfo' object has no attribute 'in_' при использовании OAuth2PasswordRequestForm в связке с Pydantic v2.

Решение: версии откатаны до стабильных (FastAPI 0.104.1, Pydantic 2.5.2, python-jose 3.3.0, fpdf2 2.7.9). Проведён полный регрессионный тест — все 9 функциональных проверок проходят (логин, RBAC, IDOR-защита, SQLi, пагинация, 401/403).

Урок аудита: слепое обновление зависимостей без проверки breaking changes недопустимо. Правильный процесс:

pip-audit / npm audit — найти уязвимости

Проверить changelog целевых версий

Обновить в изолированном venv

Прогнать полный регрессионный тест

Только затем мержить в основную ветку

Роли пользователей (RBAC)

Reader — просмотр ленты, лайки/дизлайки, настройка интересов

Analyst — + экспорт отчётов, просмотр аналитики

Admin — + управление источниками, модерация, CRUD пользователей

Иерархия: reader (0) < analyst (1) < admin (2) — реализована через фабрику зависимостей require_role().

Защита от атак

IDOR: user_id берётся из JWT-токена, не из тела запроса

SQL-инъекции: SQLAlchemy ORM + параметризованные запросы

XSS: React JSX автоэкранирование + валидация Pydantic

CSRF: JWT в заголовке (не cookies) + конкретный CORS

Брутфорс: одинаковое сообщение «Неверный username или пароль»

Утечка хэшей: password_hash исключён из всех схем ответов


## Роли пользователей (RBAC)

- **Reader** — просмотр ленты, лайки/дизлайки, настройка интересов
- **Admin** — управление источниками, модерация, аналитика
- **Analyst** — экспорт отчётов, настройка рекомендательной модели

## Запуск в Docker (ПР-15)

### Требования
Docker Desktop 4.x+ (WSL2), минимум 4 GB RAM.

### Быстрый старт
```bash
cp .env.example .env        # заполнить DB_PASSWORD, SECRET_KEY
docker compose up --build -d
docker compose ps

После запуска

| После запуска | Сервис |  
| Frontend      |http://localhost/|
| API  | http://localhost/api/  |
| Swagger  | http://localhost/docs |  
|Вход |http://localhost/login|

Архитектура

Browser → nginx:80 (frontend)
              ├── /          → React SPA (dist/)
              ├── /api/*     → app:8000 (FastAPI, префикс срезается)
              ├── /docs      → Swagger
              └── /openapi.json
                     app:8000 → db:5432 (PostgreSQL, volume postgres_data)

Образы

| Образ  | Виртуальный размер  | Реальный |   
| newsflow_ai-app (python:3.11-slim)  | 741 MB  | 180 MB |  
| newsflow_ai-frontend (node:20-alpine → nginx:alpine)  | 103 MB  | 29.1 MB |  


Первый пользователь

curl -X POST http://localhost/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","email":"admin@local.ru","password":"Admin12345","role":"admin"}'


Полезные команды

docker compose logs -f app                    # логи backend
docker compose down                           # остановить (данные в volume сохраняются)
docker compose down -v                        # остановить + УДАЛИТЬ БД
docker compose build --no-cache frontend      # пересобрать после правок
docker exec newsflow_db psql -U postgres -d newsflow_ai -c "SELECT username, role FROM users;"



Проверено в Docker
API через nginx: http://localhost/api/ → 200 JSON
Swagger + OAuth2 Authorize через /docs
JWT/RBAC: 401 без токена, 403 для reader на /reports, 200 для admin
Персистентность: после down → up -d пользователи и сессия сохранены
Логин и /users через UI (браузер → nginx → backend → БД)

---
После правок:
```powershell
cd C:\Users\Zerocool\newsflow_ai
git add README.md
git commit -m "PR-15: README - Docker section, architecture, compose commands"
git push origin main