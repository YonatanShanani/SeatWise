# SeatWise - Airline Seat Reservation

A full-stack web application for browsing and reserving airline seats. Passengers select seats on an interactive seat map, fill in passenger details, and manage their bookings.

---

## Table of Contents

1. [Local Development (minimal setup)](#local-development-minimal-setup)
2. [Run with Docker](#run-with-docker)
3. [Running Tests](#running-tests)
4. [Architecture Overview](#architecture-overview)
5. [API Reference](#api-reference)
6. [Domain Rules](#domain-rules)

---

## Local Development (minimal setup)

No database server required. The backend defaults to SQLite, which is created automatically on first start.

### Prerequisites

| Tool | Minimum version |
|------|----------------|
| Python | 3.11 |
| Node.js | 18 |

### Backend

```bash
# Install dependencies
pip install -e "backend/[dev]"

# Start the API server — SQLite DB created automatically, 60 seats seeded
uvicorn backend.app.main:app --reload
```

API is available at **http://localhost:8000**.

> **Windows:** `pip` and `uvicorn` may not be on PATH. Use the full Python path:
> ```
> C:\Users\<you>\AppData\Local\Programs\Python\Python3xx\python.exe -m pip install -e "backend/[dev]"
> C:\Users\<you>\AppData\Local\Programs\Python\Python3xx\python.exe -m uvicorn backend.app.main:app --reload
> ```

Verify it's working:
```bash
curl http://localhost:8000/api/seats
# -> JSON array of 60 seat objects
```

### Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**. Vite proxies all `/api/*` requests to the backend at `localhost:8000` automatically.

---

## Run with Docker

Requires Docker Desktop. Runs the full stack (PostgreSQL + backend + Nginx-served frontend) — no Python or Node needed on your machine.

```bash
docker compose up --build
```

Open **http://localhost:3000**.

```bash
# Stream logs
docker compose logs -f

# Stop everything (keeps the database volume)
docker compose down
```

Or use the Makefile shortcuts:

```bash
make up      # build + start
make logs    # stream logs
make down    # stop
```

---

## Running Tests

### Backend — pytest (no database server required)

Tests default to SQLite in-memory — they run without PostgreSQL or Docker.

```bash
pip install -e "backend/[dev]"

# All tests
python -m pytest backend/tests/ -v

# Single file
python -m pytest backend/tests/test_reservations.py -v

# Coverage
python -m pytest backend/tests/ --cov=backend/app --cov-report=term-missing
```

To run tests against the PostgreSQL instance started by Docker Compose:

```bash
TEST_DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/seatwise \
  python -m pytest backend/tests/ -v
```

> **Windows:** `docker compose up db` exposes port 5432 on `localhost`. Use the full Python path (see above).

### Frontend — Vitest (unit + component)

```bash
cd frontend && npm install && npm test
```

### E2E — Playwright

Requires both services running (either via Docker or local dev).

```bash
# Install browsers on first use
cd frontend && npx playwright install chromium

# Run against Docker stack
make up
cd frontend && npm run test:e2e

# Or run against local dev servers (backend + frontend already running)
cd frontend && npm run test:e2e
```

---

## Architecture Overview

```
Browser
  |
  v
frontend/  (React 18 + Vite, port 5173 in dev / Nginx on port 3000 in Docker)
  |  Dev:    Vite proxies /api/* to localhost:8000
  |  Docker: Nginx proxies /api/* to backend container
  v
backend/app/  (FastAPI, port 8000)
  |
  v
SQLite (local dev)  /  PostgreSQL 15 (Docker)
```

**User flow:**

```
/ (Seat Map)  ->  /checkout (Passenger Details)  ->  /confirmation  ->  /reservations
```

### Backend layout

```
backend/app/
  main.py               FastAPI app, CORS, lifespan (create_all + seed)
  core/config.py        Settings from .env (DATABASE_URL, CORS_ORIGINS)
  core/constants.py     Seat layout, pricing, booking limits
  models/               SQLAlchemy ORM models (Seat, Reservation, Passenger)
  schemas/              Pydantic request/response schemas
  db/session.py         Async engine + session factory
  services/             Business logic (pricing, seat CRUD, reservation rules)
  api/                  Thin route handlers (delegate to services)
tests/
  conftest.py           SQLite in-memory fixture + ASGI test client
  test_pricing.py       Pure unit tests
  test_seats.py         Seat listing + seeding
  test_reservations.py  Booking, cancellation, error cases
```

### Frontend layout

```
frontend/src/
  main.tsx              QueryClient, Router, lazy page loading
  types/index.ts        TypeScript interfaces + Zod schemas
  utils/seatUtils.ts    Pure helpers: colToType, seatPrice, constants
  store/sessionStore.ts Zustand: selectedSeatIds, lastReservation
  services/             Axios wrappers for all API endpoints
  hooks/                TanStack Query hooks (useSeats, useReservations, ...)
  components/           SeatMap, CheckoutForm, ReservationsTable, modals
  pages/                Route-level components (SeatMapPage, CheckoutPage, ...)
```

---

## Environment Variables

The backend reads from `backend/.env`. The file is included in the repo with defaults that work for local development out of the box:

| Variable | Default (local) | Docker override |
|----------|----------------|-----------------|
| `DATABASE_URL` | `sqlite+aiosqlite:///./seatwise.db` | `postgresql+asyncpg://postgres:postgres@db/seatwise` |
| `CORS_ORIGINS` | `["http://localhost:5173"]` | `["http://localhost:3000"]` |
| `LOG_LEVEL` | `INFO` | `INFO` |

To use PostgreSQL locally, change `DATABASE_URL` in `backend/.env`.

---

## API Reference

### `GET /api/seats`

Returns all 60 seats with current availability.

**Response `200`**
```json
[{ "id": "1A", "row": 1, "col": "A", "type": "window", "price": 200, "status": "available" }]
```

### `POST /api/reservations`

**Request body**
```json
{
  "flight_id": "SW001",
  "seat_ids": ["1A", "4C"],
  "passengers": [
    { "name": "Jane Smith", "dob": "1990-06-15", "phone": "+1 555 0100", "type": "adult" }
  ]
}
```

**Response `201`** — created reservation. Errors: `404` seat not found, `409` seat taken, `422` validation.

### `GET /api/reservations`

Returns all reservations with passengers and seats.

### `PATCH /api/reservations/{id}`

Update seats and passengers for an active reservation.

### `PATCH /api/reservations/{id}/cancel`

Cancel an active reservation; releases seats back to available. Errors: `404`, `409` already cancelled.

---

## Domain Rules

| Rule | Detail |
|------|--------|
| Seat layout | 10 rows x 6 columns (A-F) = 60 seats |
| Window seats (A, F) | $200 |
| Aisle seats (C, D) | $100 |
| Middle seats (B, E) | $150 |
| Max seats per booking | 9 |
| Infant/adult ratio | Max 1 infant per adult |
| Passenger types | Adult >= 18 yrs, Child 2-18 yrs, Infant < 2 yrs |
| Booking statuses | `active` / `cancelled` |
