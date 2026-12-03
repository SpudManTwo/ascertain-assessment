# Ascertain - Patient Dashboard Assessment

React + TypeScript frontend, FastAPI backend, PostgreSQL database.

## Quick start (Docker - Windows, macOS, Linux)

Requires Docker with Compose v2.

```bash
cp env.default .env      # optional - sensible defaults are built in (PowerShell: Copy-Item env.default .env)
docker compose up --build
```

| Service  | URL                                      |
| -------- | ---------------------------------------- |
| Frontend | http://localhost:3000                    |
| API      | http://localhost:8000                    |
| API docs | http://localhost:8000/docs               |
| Postgres | localhost:5432 (`ascertain`/`ascertain`) |

On startup the backend runs Alembic migrations (`alembic upgrade head`) and seeds 200 sample patients with notes if the table is empty. Reset data with `docker compose down -v`.

## Docker with hot reload

```bash
docker compose up --build backend-dev frontend-dev
```

Frontend (Vite HMR) on http://localhost:5173, API on :8000 with `uvicorn --reload`. Source is bind-mounted, so edits in `backend/` and `frontend/src/` apply immediately (file polling is enabled so this also works on Windows/macOS bind mounts).

## macOS / Linux - running without Docker for the apps

Prerequisites: Python 3.11+ (with `venv`; on Debian/Ubuntu `sudo apt install python3-venv python3-pip`), Node.js 20+, and a PostgreSQL 16 instance. The easiest Postgres is the compose service; if you have no Docker, install Postgres natively (`brew install postgresql@16` / `sudo apt install postgresql`) and create a database/user matching `DATABASE_URL`.

```bash
# 1. Database
docker compose up -d db

# 2. Backend - terminal 1
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt -r requirements-dev.txt
export DATABASE_URL=postgresql+psycopg://ascertain:ascertain@localhost:5432/ascertain
alembic upgrade head
uvicorn app.main:app --reload        # http://localhost:8000 (seeds sample data on first start)

# 3. Frontend - terminal 2
cd frontend
npm install
npm run dev                          # http://localhost:5173 (proxies /api -> :8000)
```

Linux notes: install `python3-venv` (Debian/Ubuntu: `sudo apt install python3-venv python3-pip`); if Docker needs root, prefix with `sudo` or add yourself to the `docker` group. On macOS use `python3` from Homebrew or python.org if the system one is older than 3.11.

On Windows (PowerShell), activate the venv with `.venv\Scripts\Activate.ps1` and set the variable with `$env:DATABASE_URL="..."`.

## Testing

| Suite | Command | Notes |
| ----- | ------- | ----- |
| API unit tests (pytest) | `cd backend && pytest` | Needs Postgres; uses a separate `<db>_test` database (auto-created). Override with `TEST_DATABASE_URL`. |
| Component tests (Vitest + Testing Library) | `cd frontend && npm test` | No backend needed. |
| End-to-end (Playwright) | `cd frontend && npx playwright install chromium && npm run e2e` | Needs the stack running (`docker compose up`); set `E2E_BASE_URL` to target another URL, e.g. `http://localhost:5173`. |
| Lint / format / types | `npm run lint`, `npm run format:check`, `npm run build` | |

Run API tests inside the dev containers: `docker compose exec backend-dev pytest`.

## CI

[.github/workflows/ci.yml](.github/workflows/ci.yml) runs on every push/PR: backend (migrations up/down + pytest against a Postgres service), frontend (lint, format check, component tests, build), then E2E against the full Docker Compose stack, and builds both images on `main`.

## Architecture

- **Frontend** (`frontend/`): Vite, React 19, TypeScript (strict), Tailwind CSS v4, React Router, TanStack Query (server state/caching), Zustand (theme), React Hook Form + Zod (forms), TanStack Virtual (list virtualization), lucide icons. `api/` contains the typed client, individual types and constants; `pages/` and `components/` group logic and separate JSX views in component folders. In Docker, nginx serves the build and proxies `/api` to the backend, so no CORS config is needed.
- **Backend** (`backend/app/`): FastAPI, SQLAlchemy 2, Pydantic v2, Alembic. `routers/` contains API routes, `data/` contains the database, schema, seed, constants and model modules, and `business/` holds summary logic. A middleware logs every request (method, path, status, duration) and sets an `X-Request-ID` header (an incoming one is reused).
- **Database**: `patients` and `notes` tables (notes cascade-delete with their patient), created by `backend/alembic/versions`.

## API

| Method | Path | Notes |
| ------ | ---- | ----- |
| GET | `/health` | `{"status": "ok"}` |
| GET | `/patients` | `page`, `page_size` (â‰¤100), `search`, `status`, `blood_type`, `condition`, `min_age`, `max_age`, `sort_by` (`name`/`age`/`last_visit`/`status`/`created_at`), `order` |
| GET | `/patients/stats` | Totals by status (powers the dashboard chart) |
| POST / GET / PUT / DELETE | `/patients[/{id}]` | 201 / 200 / 200 / 204 |
| GET / POST | `/patients/{id}/notes` | POST body: `{"content": "...", "timestamp": "<optional ISO>"}` |
| DELETE | `/patients/{id}/notes/{note_id}` | 204 |
| GET | `/patients/{id}/summary` | Identifiers, narrative from notes, conditions, allergies |

Errors: `404` not found, `409` duplicate email, `422` validation (field-level messages shown in the form).

## Features

 - Dashboard stats with a patient-status donut chart
 - searchable/filterable/sortable patient list (state kept in URL, debounced search, server-side pagination with 20/50/100 rows per page, virtualized rendering so only visible rows are mounted)
 - patient detail with notes and generated summary
 - create/edit form with client and server validation
 - network-error handling with retry
 - responsive layout
 - dark/light theme.
 - Routes are code-split and lazy-loaded
 - list rows and notes are memoized.

## Notes

- The patient summary is generated deterministically from templates instead from an LLM.
- Ports and credentials are configurable via `.env` (see `env.default`).
