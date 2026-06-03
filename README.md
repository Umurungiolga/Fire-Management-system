# 🧯 TZW LTD — Fire Extinguisher Management System

A **RESTful Microservices** platform for managing, inspecting, and maintaining fire extinguishers across commercial buildings — built for TZW LTD.

> Stack: **Node.js + Express** microservices · **PostgreSQL** (database-per-service) · **JWT** auth + RBAC · **Swagger/OpenAPI** · **React + Vite + Tailwind** frontend · **API Gateway**.

---

## 🏗️ Architecture

```
                         ┌────────────────────────┐
   React + Vite + TW ───▶│   API Gateway  :8080   │  (CORS, Helmet, rate-limit, /docs)
        (:5173)          └───────────┬────────────┘
                                     │  /api/*  (proxy + path rewrite)
        ┌────────────────┬───────────┼───────────────┬────────────────┐
        ▼                ▼           ▼                ▼                ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ user-service │ │ extinguisher │ │  inspection  │ │  reporting   │ │ notification │
│    :4001     │ │    :4002     │ │    :4003     │ │    :4004     │ │    :4005     │
│ auth + RBAC  │ │   CRUD       │ │ insp + maint │ │ PDF/CSV/HTTP │ │  in-app msgs │
└──────┬───────┘ └──────┬───────┘ └──────┬───────┘ └──────────────┘ └──────┬───────┘
       │ userdb         │ extinguisherdb │ inspectiondb                    │ notificationdb
       └────────────────┴────────┬───────┴─────────────────────────────────┘
                          ┌───────▼────────┐
                          │   PostgreSQL    │  (4 isolated databases)
                          └─────────────────┘
```

- **`packages/common`** — shared library: JWT/auth middleware, Joi validation, Winston logging, pagination, error handling, security middleware, service-to-service HTTP client.
- **Reporting** is stateless — it aggregates live data from the extinguisher & inspection services over HTTP (forwarding the caller's JWT).

---

## ✅ Requirements

- **Node.js ≥ 20** (you have v24 ✔)
- **PostgreSQL ≥ 14** — running and reachable. Pick one:
  - **Local install:** [postgresql.org/download](https://www.postgresql.org/download/) → create user `twz` / password `twz_password`.
  - **Free cloud DB (fastest, no install):** create a project at [neon.tech](https://neon.tech) or [supabase.com](https://supabase.com) and copy the connection details into `.env`.
  - **Docker (optional):** `docker compose up -d postgres`.

---

## 🚀 Quick Start (local, no Docker)

```bash
# 1. Install everything (npm workspaces)
npm install

# 2. Configure environment
cp .env.example .env
#    → edit .env: set POSTGRES_HOST / PORT / USER / PASSWORD to your database.
#    → if using ONE cloud database instead of 4, point all *_DB vars to the same db name.

# 3. Create the per-service databases (skip if your provider gives one db — see note below)
#    Run db/init/01-create-databases.sql against your server, e.g. with any SQL client.

# 4. Create tables + seed demo data
npm run migrate
npm run seed

# 5. Start everything (6 services + frontend) in one command
npm run dev
```

Then open:

| URL | What |
|-----|------|
| http://localhost:5173 | **Frontend** (React app) |
| http://localhost:8080/docs | **Aggregated Swagger UI** (all services) |
| http://localhost:8080/health | Gateway health + routes |
| http://localhost:4001/docs … 4005/docs | Per-service Swagger |

> **Single-database providers (Neon/Supabase free tier):** they give you one database. Set `USER_DB`, `EXTINGUISHER_DB`, `INSPECTION_DB`, `NOTIFICATION_DB` in `.env` all to that same database name and skip step 3 — the tables don't collide.

### 🔑 Demo accounts (created by `npm run seed`)

| Role | Email | Password |
|------|-------|----------|
| Admin | `umurungiolga12@gmail.com` | `Admin@123` |
| Inspector | `muhorakeyeolga35@gmail.com` | `Inspect@123` |
| User | `user@twz.com` | `User@1234` |

---

## 🧩 Microservices & Key Endpoints

All client traffic goes through the gateway prefix **`/api`**.

### User & Authentication Service (`/api/auth`, `/api/users`)
`POST /auth/register` · `POST /auth/login` · `POST /auth/refresh` · `POST /auth/logout` · `POST /auth/forgot-password` · `POST /auth/reset-password`
`GET/PUT /users/me` · `PUT /users/me/password` · `GET /users` *(admin, paginated)* · `GET/PUT/DELETE /users/:id` *(admin)*

### Fire Extinguisher Service (`/api/extinguishers`)
`POST /` · `GET /` *(paginated, searchable, filterable)* · `GET /:id` · `PUT /:id` · `DELETE /:id` · `GET /stats`

### Inspection & Maintenance Service (`/api/inspections`, `/api/maintenance`)
`POST /inspections` *(schedule + notify)* · `GET /inspections` · `PUT /inspections/:id` · `GET /inspections/stats`
`POST /maintenance` · `GET /maintenance` · `GET /maintenance/stats`

### Reporting Service (`/api/reports`)
`GET /reports/summary` · `GET /reports/export?format=pdf|csv&dataset=inventory|compliance`

### Notification Service (`/api/notifications`)
`GET /notifications` *(paginated)* · `POST /notifications` · `PUT /notifications/:id/read`

---

## 🔐 Security

- **JWT** access (15m) + refresh (7d) tokens; refresh tokens are **hashed & revocable** (logout / rotation / password change).
- **RBAC** via shared `authorize(...roles)` middleware — `admin`, `inspector`, `user`.
- **bcrypt** password hashing; passwords never returned by any endpoint.
- **Helmet** (secure headers), **CORS** allow-list, **HPP** (param pollution), **rate limiting** (global + stricter on auth), **body size limits**, **Joi** input validation, centralized exception handling, and Postgres-error → HTTP mapping.

## 📈 Cross-cutting

- **Pagination** — every list endpoint returns `{ data, pagination: { page, limit, total, totalPages, hasNext, hasPrev } }`.
- **Logging** — structured Winston logs to console + `logs/<service>-*.log`, plus Morgan HTTP logs.

---

## 📦 Project Structure

```
TWZ/
├── docker-compose.yml         # optional full-stack orchestration
├── db/init/                   # creates the 4 databases
├── packages/common/           # shared middleware & utilities (@twz/common)
├── services/
│   ├── api-gateway/           # routing + aggregated Swagger
│   ├── user-service/          # auth, RBAC, profiles
│   ├── extinguisher-service/  # inventory CRUD
│   ├── inspection-service/    # inspections + maintenance
│   ├── reporting-service/     # reports + PDF/CSV export
│   └── notification-service/  # in-app notifications
├── frontend/                  # React + Vite + Tailwind
└── docs/                      # ERD, deployment guide, user manual
```

## 🐳 Run with Docker (optional)

```bash
cp .env.example .env
docker compose up --build
# migrations run automatically on each service's startup
```

See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) and [`docs/ERD.md`](docs/ERD.md) for more.
