# Todo App

Учебный проект: todo-приложение на Vue 3 + Express + PostgreSQL.
Монорепозиторий на pnpm: `backend/`, `frontend/`, `shared/`.

## Стек

- **Backend:** Express 5, PostgreSQL 16, `pg`, `node-pg-migrate`, `zod`, JWT (access + refresh в httpOnly cookie), `bcrypt`
- **Frontend:** Vue 3, Vite, Pinia, Vue Router, Vuetify, Axios
- **Shared:** zod-схемы и TS-типы, общие для бэка и фронта
- **Инфра:** Docker Compose (PostgreSQL), pnpm workspaces

## Быстрый старт

Требуется: Node.js 22.18+ или 24.12+, pnpm, Docker.

```bash
# 1. Зависимости
pnpm install

# 2. Переменные окружения
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 3. Поднять БД
docker compose up -d

# 4. Миграции
pnpm --filter backend migrate:up

# 5. Запуск (бэк + фронт параллельно)
pnpm dev
