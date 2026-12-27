# ===== ЭТАП 1: Сборка =====
FROM node:20-alpine AS builder
WORKDIR /app

# Установка зависимостей (кэшируется)
COPY package*.json ./
RUN npm ci

# Копирование кода и сборка
COPY . .

# Переменная для сборки (nginx будет проксировать /api)
ARG VITE_API_URL
ENV VITE_API_URL=${VITE_API_URL:-/api}
RUN npm run build

# ===== ЭТАП 2: Продакшн-образ с nginx =====
FROM nginx:alpine

# Копируем только собранные файлы (не node_modules!)
COPY --from=builder /app/dist /usr/share/nginx/html

# Копируем конфигурацию nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]