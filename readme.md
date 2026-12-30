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
```

- Frontend: http://localhost:5173

- Backend: http://localhost:3000

- Health-check: http://localhost:3000/api/health

## Переменные окружения

| Файл | Переменные | Назначение |
| --- | --- | --- |
| .env (корень) | POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB, POSTGRES_PORT | Для docker-compose.yml |
| backend/.env | PORT, NODE_ENV, DATABASE_URL, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET | Express-сервер |
| frontend/.env | VITE_API_URL | Базовый URL API для axios |

DATABASE_URL должен соответствовать переменным из корневого .env, например:
postgres://pg_user:pg_password@localhost:5432/pg_db.

## Скрипты

Корень
```bash
pnpm dev              # бэк + фронт параллельно
pnpm dev:backend      # только бэк
pnpm dev:frontend     # только фронт
pnpm build            # сборка обоих пакетов
pnpm lint             # линт обоих пакетов
Backend
bash
pnpm --filter backend dev             # tsx watch src/server.ts
pnpm --filter backend build           # tsup → dist/
pnpm --filter backend start           # node dist/server.js
pnpm --filter backend typecheck       # tsc --noEmit
pnpm --filter backend migrate:up      # накатить миграции
pnpm --filter backend migrate:down    # откатить последнюю
pnpm --filter backend migrate:create <name>  # создать новую миграцию
Frontend
bash
pnpm --filter frontend dev            # vite
pnpm --filter frontend build          # type-check + vite build
pnpm --filter frontend preview        # vite preview
pnpm --filter frontend type-check     # vue-tsc --build
pnpm --filter frontend lint           # oxlint + eslint
pnpm --filter frontend format         # prettier
```

## Структура

```text
.
├── backend/
│   ├── migrations/            # node-pg-migrate
│   └── src/
│       ├── config/            # env (zod), db (pg.Pool)
│       ├── controllers/       # auth, todo, health
│       ├── middlewares/       # validate, requireAuth, errorHandler, asyncHandler
│       ├── repositories/      # SQL-запросы
│       ├── routes/
│       ├── services/          # бизнес-логика (auth, token, todo)
│       ├── types/             # express.d.ts (req.user)
│       ├── utils/             # HttpError, cookies
│       ├── app.ts
│       └── server.ts
├── frontend/
│   └── src/
│       ├── api/               # http (axios instance + интерцептор), auth, todos
│       ├── components/
│       │   ├── common/        # Toasts, ui-dialog
│       │   └── Todos/         # Header, List, Item, Form, types
│       ├── router/
│       ├── stores/            # auth, app, todos, toasts
│       ├── views/             # LoginView, RegisterView, TodosView
│       ├── App.vue
│       └── main.ts
├── shared/
│   └── src/
│       ├── schemas/           # zod-схемы: auth.schema, todo.schema
│       ├── types/             # auth, todo
│       └── index.ts
├── docker-compose.yml
├── pnpm-workspace.yaml
└── package.json
```

## API

Auth

| Метод |	Путь |	Описание |
| --- | --- | --- |
| POST | /api/auth/register | Регистрация. 201 + ставит cookie |
| POST | /api/auth/login | Логин. 200 + ставит cookie |
| POST | /api/auth/refresh | Обновить пару токенов по refresh-cookie |
| POST | /api/auth/logout | Очистить cookie. 204 |
| GET | /api/auth/me | Текущий пользователь (требует auth) |

Todos (все требуют auth, привязаны к user_id)

| Метод | Путь | Описание |
| --- | --- | --- |
| GET | /api/todos | Список |
| GET | /api/todos/:id | Одна таска |
| POST | /api/todos | Создать ({ title }) |
| PATCH | /api/todos/:id | Обновить ({ title?, is_done? }, хотя бы одно поле) |
| DELETE | /api/todos/:id | Удалить |

Валидация через zod. Ошибки: 400 (валидация), 401 (auth), 404 (не найдено), 409 (email занят).

## Аутентификация

accessToken (15 мин) и refreshToken (7 дней) — в httpOnly cookie, sameSite: 'lax', secure в проде.

refreshToken имеет path=/api/auth/refresh — уходит только на этот эндпоинт.

На фронте axios-интерцептор:

401 от /auth/login и /auth/register пропускается как есть (это «неверные креды», а не «сессия истекла»);

401 от остальных эндпоинтов → один POST /auth/refresh (single-flight, чтобы параллельные запросы не делали 10 рефрешей) → повтор исходного запроса;

5xx/network error на /refresh → ошибка пробрасывается, сессия считается живой (сервер недоступен);

4xx на /refresh или повторный 401 после рефреша → локальный logout + редирект на /login.

При старте приложения роутер-гард вызывает app.initApp() → auth.checkAuth() → GET /auth/me. Пока не завершено — RouterView не рендерится.

## Осознанные компромиссы

refreshToken с path=/api/auth/refresh. Минимизирует surface, но /auth/logout не получает куку — серверный отзыв refresh-токена через её чтение невозможен. Логаут чистит куку на клиенте (Set-Cookie: max-age=0). Для полноценного отзыва нужен blacklist (jti в БД) — вынесено за рамки.

logout() при недоступном сервере делает локальную очистку (clearLocalAuth) и try/catch вокруг http.post('/auth/logout'). Если сервер лёг, юзер всё равно локально разлогинен; при возврате сервера и перезагрузке страницы (куки ещё живы) авторизация вернётся.

updated_at обновляется триггером БД (BEFORE UPDATE FOR EACH ROW), не в репозитории — чтобы ручные UPDATE через psql/DBeaver тоже обновляли поле.

Удаление таски в UI — отложенное (клик «удалить» → 3 секунды, в течение которых кнопка превращается в «отменить» → потом DELETE). Если компонент размонтируется в эти 3 секунды (смена фильтра, уход с роута) — удаление коммитится.
