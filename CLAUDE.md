# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Project Constitution

**SeatWise** is an airline seat reservation web application. Passengers can browse a seat map, select and reserve seats, complete a checkout flow, and manage their existing reservations. Built with React + FastAPI. No authentication in this build.

## Stack
- **Frontend:** React 18 (TypeScript strict), React Router v6, TanStack Query v5, Zustand, Zod, Tailwind CSS, axios
- **Backend:** FastAPI (Python 3.11+), async-first, structlog
- **Database:** SQLite (dev) via SQLAlchemy 2 async + aiosqlite; PostgreSQL (prod) via asyncpg. Tables are created automatically on startup via `Base.metadata.create_all` — Alembic is not initialized.
- **Testing (Backend):** pytest + pytest-asyncio + httpx (async test client); SQLite in-memory for all tests
- **Testing (Frontend):** Vitest + React Testing Library (unit + component); Playwright (E2E)

---

## Behavior Rules

### 1. Plan Mode Default
- Enter plan mode for ANY non-trivial task (3+ steps or architectural decisions)
- Use plan mode for verification steps, not just building
- Write detailed specs upfront — `@pm` must sign off before any code is written
- Write plans that a staff engineer would be proud to hand off

### 2. Self-Improvement Loop
- After ANY correction from the user: update `tasks/lessons.md` with the pattern
- Write rules for yourself that prevent the same mistake
- Ruthlessly iterate on these lessons until the mistake rate drops
- Review `tasks/lessons.md` at the start of every session

### 3. Verification Before Done
- Never mark a task complete without proving it works
- Diff behavior between main and your changes when relevant
- Ask yourself: "Would a staff engineer approve this?"
- Run tests, check logs, demonstrate correctness
- For UI tasks: complete the Visual QA loop (see below) before marking done

### 4. Demand Elegance (Balanced)
- For non-trivial changes: pause and ask "is there a more elegant way?"
- If a fix feels hacky: "Knowing everything I know now, implement the elegant solution"
- Skip this for simple, obvious fixes — don't overengineer
- Challenge your own work before presenting it

## Core Principles
- **Simplicity First:** Make every change as simple as possible. Minimal blast radius.
- **No Laziness:** Find root causes. No temporary fixes. Senior developer standards.
- **Domain rules are enforced in the backend service layer** — never only on the frontend.

---

## Domain Rules (enforce everywhere — backend, frontend, and tests)

- Seat layout: 10 rows × 6 columns (A–F) = 60 seats total. Seat IDs formatted as `<row><col>` e.g. `1A`, `4C`, `10F`.
- Seat types and base prices:
  - **Window** (columns A, F): $200
  - **Aisle** (columns C, D): $100
  - **Middle** (columns B, E): $150
- Seat states: `available`, `reserved` (booked by anyone), `selected` (chosen in the current user session — frontend-only state).
- A reservation cannot exceed **9 seats**.
- Maximum **1 Infant per Adult** in a booking (e.g. 2 infants require ≥ 2 adults).
- Passenger types: `adult`, `child`, `infant` — name, DOB, and phone number are required per passenger.
- Booking status: `active` or `cancelled`.
- Flight identifier is assigned by the backend and included in every booking response.

---

## Commands

> **Windows note:** `pip`, `python`, `pytest`, and `uvicorn` are not on PATH. Always use the full interpreter path:
> `C:/Users/yonat/AppData/Local/Programs/Python/Python314/python.exe`

### Backend
```bash
# Install dependencies (uses pyproject.toml — no requirements.txt)
C:/Users/yonat/AppData/Local/Programs/Python/Python314/python.exe -m pip install -e "backend/[dev]"

# Run dev server (from repo root)
C:/Users/yonat/AppData/Local/Programs/Python/Python314/python.exe -m uvicorn backend.app.main:app --reload

# Run all backend tests (SQLite in-memory — no PostgreSQL needed)
C:/Users/yonat/AppData/Local/Programs/Python/Python314/python.exe -m pytest backend/tests/

# Run a single test file
C:/Users/yonat/AppData/Local/Programs/Python/Python314/python.exe -m pytest backend/tests/test_<name>.py -v

# Run with coverage report
C:/Users/yonat/AppData/Local/Programs/Python/Python314/python.exe -m pytest backend/tests/ --cov=backend/app --cov-report=term-missing
```

### Frontend
```bash
# Install dependencies
cd frontend && npm install

# Run dev server
npm run dev

# Run unit + component tests (Vitest)
npm test

# Run tests in watch mode
npm run test:watch

# Run a single test file
npm test -- src/components/SeatMap.test.tsx

# Run E2E tests (Playwright) — requires both services running
npm run test:e2e

# Type check
npm run type-check

# Lint
npm run lint
```

---

## Testing Strategy

### Backend Tests (`backend/tests/`)
- **Unit tests** — pure service-layer logic: pricing, seat-type resolution, infant/adult ratio validation, seat count cap. No DB, no HTTP.
- **Integration tests** — full request/response cycles via `httpx.AsyncClient` against SQLite in-memory. Cover happy paths and all documented error cases: over-capacity booking, infant ratio violation, double-reservation of the same seat, cancelling a non-existent booking.
- Every new endpoint or service function must ship with at least one test. No exceptions.

### Frontend Tests
- **Unit tests (Vitest)** — pure utility functions and Zod schema validators: seat ID formatting, price calculation, passenger validation rules.
- **Component tests (Vitest + React Testing Library)** — render each component in isolation, mock API calls with `msw`. Key components to cover:
  - `SeatMap` — renders 60 seats, correct disabled state for reserved seats, tooltip content on hover, seat selection toggling, live summary updates.
  - `CheckoutForm` — passenger field rendering per selected seat, infant/adult ratio error, 9-seat cap error, field-level validation (DOB format, phone format).
  - `ReservationsTable` — renders booking rows, cancel action triggers correct API call, status badge rendering.
- **E2E tests (Playwright)** — full user flows against the running stack:
  - Happy path: browse seat map → select seats → fill checkout → confirm → see reservation in table.
  - Cancel flow: cancel an active booking → status changes to Cancelled.
  - Validation flow: attempt to book 10 seats → error shown; attempt 2 infants with 1 adult → error shown.

### Test File Conventions
- Backend: `backend/tests/test_<domain>.py` (e.g. `test_reservations.py`, `test_seats.py`, `test_pricing.py`)
- Frontend unit/component: co-located at `src/<path>/ComponentName.test.tsx`
- E2E: `frontend/tests/e2e/<flow>.spec.ts` (e.g. `booking-flow.spec.ts`, `cancellation.spec.ts`)

---

## Visual QA — Screenshot Comparison Workflow

This is the mandatory UI verification loop for any task that changes the appearance of a page or component.

### How It Works
1. **Reference screenshots** live in `Screenshots/reference/`. They show the target design — either from an existing platform, a mockup, or a prior approved state. These are provided by the user and are **never modified by agents**.
2. After implementing or changing UI, `@frontend-lead` takes a screenshot of the running local frontend and saves it to `Screenshots/current/` with the same filename as the reference.
3. `@visual-qa` performs a side-by-side diff between the reference and current screenshot, produces a written gap report, and rates similarity on a **1–10 scale**.
4. If the score is **below 8**, Claude iterates on the UI and repeats from step 2.
5. Only when the score reaches **8 or above** may the UI task be marked complete.

### Screenshot Naming Convention
```
Screenshots/
├── reference/          # Provided by user — never modified by agents
│   ├── seat-map.png
│   ├── checkout.png
│   └── reservations-table.png
└── current/            # Generated by Claude after each UI iteration
    ├── seat-map.png
    ├── checkout.png
    └── reservations-table.png
```

### Agent Responsibilities in Visual QA
- `@frontend-lead` — implements the UI change and captures the screenshot into `Screenshots/current/`.
- `@visual-qa` — compares reference vs. current, writes the gap report, assigns the similarity score, lists specific diffs (spacing, color, layout, typography, component placement). **Read-only — never modifies files.**
- The parent agent reads the gap report and applies fixes before re-triggering `@visual-qa`.

### Gap Report Format (produced by `@visual-qa`)
```
## Visual QA Report — <page-name> — Iteration <N>

**Similarity score:** X/10

**Matches:**
- ...

**Gaps:**
- [ ] <specific diff with enough detail to act on>
- [ ] ...

**Verdict:** PASS (≥8) | ITERATE (<8)
```

### When to Run Visual QA
- Any new page or route is implemented.
- Any existing page's layout, color, spacing, or typography is changed.
- After a component refactor that touches rendered output.
- Explicitly requested by the user via `/visual-qa`.

---

## Workflow for Feature Requests

**Always invoke `@pm` first** for any new feature or task. No code is written until `@pm` has produced its planning output and the user has acknowledged it.

Full standard flow:
1. `@pm` — analyzes requirements, identifies edge cases, defines acceptance criteria, proposes data model and API contract
2. `@architect` — reviews system design against the plan
3. `@backend-lead` / `@frontend-lead` — implement per the approved plan
4. `@visual-qa` — screenshot comparison loop until score ≥ 8 (UI tasks only)
5. `@qa` — runs tests; returns PASS / FAIL / PARTIAL
6. `@code-reviewer` or `@security-reviewer` — only when explicitly requested

**Subagents are read-only reporters** — they never modify files. All code changes are made by the parent agent.

- Use `@research` if you're unfamiliar with a library or existing pattern in the codebase.
- Use `@qa` to run tests after writing code if there's meaningful logic to verify.

---

## Self-Annealing
When something breaks:

1. Read the error and understand the root cause
2. Fix the code
3. Re-run `@qa` to confirm the fix
4. Update `tasks/lessons.md` with what was learned
5. Update the relevant agent or skill file if the fix reveals a missing convention

---

## File Hygiene
- `.tmp/` — intermediate files generated during processing; never commit
- `frontend/` and `backend/` — source code; commit everything here
- `.env` — secrets and environment config; never commit
- `Screenshots/` — user-provided UI mockups live here directly until organized into subdirs
- `Screenshots/reference/` — move mockups here before starting Visual QA; provided by user; never modified by agents
- `Screenshots/current/` — generated by agents during Visual QA iterations; not committed
- `tasks/lessons.md` — self-improvement log; always commit
- Final outputs go to cloud storage or `outputs/`, not scattered in root

---

## Project Structure
```
SeatWise/
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable UI components (SeatMap, SeatCell, CheckoutForm, ReservationsTable, …)
│   │   ├── pages/            # Route-level page components (SeatMapPage, CheckoutPage, ReservationsPage)
│   │   ├── hooks/            # Custom React hooks (useSeats, useBooking, useReservations, …)
│   │   ├── services/         # API call wrappers (seats.ts, reservations.ts)
│   │   ├── store/            # Zustand session store (selected seats, checkout state)
│   │   ├── types/            # Shared TypeScript types (Seat, Reservation, Passenger, …)
│   │   └── utils/            # Pure utility functions (pricing, seat-id parsing, validation helpers)
│   └── tests/
│       └── e2e/              # Playwright E2E specs
├── backend/
│   ├── app/
│   │   ├── api/              # Route handlers (thin — logic lives in services)
│   │   │   ├── seats.py
│   │   │   └── reservations.py
│   │   ├── services/         # Business logic (seat_service, reservation_service, pricing_service)
│   │   ├── models/           # SQLAlchemy ORM models (Seat, Reservation, Passenger)
│   │   ├── schemas/          # Pydantic request/response schemas
│   │   ├── db/               # Database session, migrations config
│   │   └── core/             # Config, logging, constants (seat layout, price map)
│   └── tests/
│       ├── test_seats.py
│       ├── test_reservations.py
│       └── test_pricing.py
├── Agents/                   # Agent definition files (.md)
├── Skills/                   # Skill (slash command) definition files (.md)
├── Screenshots/
│   ├── reference/            # Target designs — provided by user, never modified
│   └── current/              # Agent-generated during Visual QA iterations
├── tasks/
│   └── lessons.md            # Self-improvement log — always kept up to date
└── .tmp/                     # Intermediate files — never commit
```

---

## Code Conventions

### Backend (FastAPI + Python)
- Route handlers must be thin — delegate to service layer immediately
- All DB access goes through the service layer, never from route handlers directly
- Use `async def` for all route handlers and DB operations
- Pydantic schemas for all request bodies and responses — no raw dicts
- HTTP exceptions use `raise HTTPException(status_code=..., detail=...)`
- Use `structlog` for logging; `scrub_sensitive_fields` processor runs automatically
- Alembic for all schema changes — never modify DB directly
- Seat type and price are derived from column letter at service layer — never stored as magic numbers in route handlers
- Seat reservation must use `SELECT FOR UPDATE` to prevent double-booking race conditions

### Frontend (React + TypeScript)
- Functional components only — no class components
- One component per file; filename matches component name
- Custom hooks for any stateful logic shared across 2+ components
- `services/` layer for all API calls — no `fetch` or `axios` directly in components; all axios calls use `withCredentials: true`
- Zod schemas for all API response validation
- Tailwind CSS for styling — no inline styles
- `React.lazy` + `Suspense` for route-level code splitting
- Path alias `@/` maps to `src/` (configured in tsconfig + vite)
- Selected-seat state lives in Zustand session store, not component state; cleared on booking confirmation
- Seat availability is always fetched fresh from the backend — never assumed from local state
- UI is LTR English — `index.html` sets `dir="ltr"` and `lang="en"`

---

## API Contract (source of truth)

```
GET   /api/seats                         → SeatSchema[]
POST  /api/reservations                  → ReservationSchema
GET   /api/reservations                  → ReservationSchema[]
PATCH /api/reservations/{id}/cancel      → ReservationSchema
```

**POST /api/reservations** request body:
```json
{
  "flight_id": "string",
  "seat_ids": ["1A", "2B"],
  "passengers": [
    { "name": "string", "dob": "YYYY-MM-DD", "phone": "string", "type": "adult|child|infant" }
  ]
}
```

**ReservationSchema** response:
```json
{
  "id": "uuid",
  "booking_date": "ISO8601",
  "flight_id": "string",
  "seats": ["1A", "2B"],
  "passengers": [...],
  "total_price": 350.00,
  "status": "active|cancelled"
}
```

---

## Commit Format
```
type(scope): short description

Types: feat | fix | refactor | test | docs | chore
Example: feat(reservations): enforce infant-to-adult ratio in booking service
```

---

## Available Agents
Agent definitions live in `Agents/`. Spawn them via the Agent tool or reference inline as `@name`.

- `@pm` — **always runs first**; analyzes requirements, identifies edge cases, defines acceptance criteria, proposes data model and API contracts before any code is written
- `@architect` — reviews system design before implementation
- `@security-reviewer` — audits for vulnerabilities before and after coding
- `@frontend-lead` — plans and reviews React/TypeScript implementation; captures screenshots for Visual QA
- `@backend-lead` — plans and reviews FastAPI/PostgreSQL implementation
- `@visual-qa` — screenshot comparison loop; produces gap reports and similarity scores; **read-only**
- `@qa` — generates and runs tests; returns PASS / FAIL / PARTIAL
- `@code-reviewer` — unbiased review; returns PASS / PASS WITH NOTES / NEEDS CHANGES
- `@research` — deep investigation (web + files) without polluting main context
- `@orchestrator` — coordinates the full council workflow end-to-end

---

## Available Skills (Slash Commands)
Skill definitions live in `Skills/`.

- `/new-feature` — triggers full council review (PM → Architect → Leads) before implementing anything
- `/visual-qa` — triggers a Visual QA screenshot comparison cycle for the specified page
- `/review` — runs Architect + CodeReviewer on existing code
- `/security-audit` — runs SecurityReviewer on a specific path or feature
