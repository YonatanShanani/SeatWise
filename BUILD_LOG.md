# SeatWise — AI Build Log

Chronological record of every user prompt used to build this project with Claude Code.
Prompts are grouped by conversation session (each session continued from the previous one when context ran out).

---

## Session 1 — Project Bootstrap

**Prompt 1**
```
/init
```
> Kicked off CLAUDE.md creation — project constitution, commands, architecture overview.

---

**Prompt 2**
```
Build the missing visual-qa skill and @pm agent, these are important for the app building flow
```
> Created the `/visual-qa` skill definition and `@pm` agent definition in `Agents/` and `Skills/`.

---

**Prompt 3** *(interrupted)*
```
Build a full-stack web application for reserving airline seats. Passengers can browse a seat map,
select and reserve seats, complete a checkout flow, and manage their existing reservations.
The seat map is a fixed layout of 10 rows × 6 columns (A–F), giving 60 seats total...
```

---

**Prompt 4** *(full version, with screenshots attached)*
```
Use the Seat selecting screenshots and build an identical full-stack web application for reserving
airline seats. Passengers can browse a seat map, select and reserve seats, complete a checkout
flow, and manage their existing reservations.

The seat map is a fixed layout of 10 rows × 6 columns (A–F), giving 60 seats total. Each seat is
identified by its row number and column letter — for example, 1A, 4C, 10F. Think of it like a
small commercial aircraft cabin.

The seat can be one of the following types: window, middle or aisle with prices $200, $150, $100.
Max 9 seats per booking. Max 1 infant per adult. Passenger types: adult, child, infant.
Booking status: active or cancelled.
```
> Full greenfield build: FastAPI backend, SQLAlchemy models, pytest suite, React 18 frontend,
> TanStack Query, Zustand, Zod, Tailwind CSS — all matching the provided UI screenshots.

---

**Prompt 5**
```
Write a documentation of the technical aspects of the app and a guide for deploying it locally
```
> Produced the initial README.md with architecture overview, local dev setup, and API reference.

---

## Session 2 — UI Polish & Feature Additions

**Prompt 6** *(terminal output pasted)*
```
pip : The term 'pip' is not recognized as the name of a cmdlet, function, script file,
or operable program.
```
> Led to fixing all commands in CLAUDE.md and README to use the full Python interpreter path
> on Windows: `C:/Users/yonat/AppData/Local/Programs/Python/Python314/python.exe`

---

**Prompt 7**
```
/init
```
> Re-ran CLAUDE.md init to incorporate fixes and new patterns discovered during the build.

---

**Prompt 8**
```
Change the tel aviv - munich examples to a more general expression "Departure - Destination"
```
> Replaced hardcoded city names in the UI with generic placeholder text.

---

**Prompt 9**
```
Change the sum of seats selected display so it won't display the seats selected out of 9,
only the num of seats selected. Also when entering a phone number, validate letters are not
accepted, and validate that an adult selected passenger date of birth is 18 years or more
from the current date, an infant is until two years from this date and a child between
2 and 18 years
```
> Three changes: simplified seat count display, phone number input validation (digits only),
> server-side and client-side DOB validation per passenger type.

---

**Prompt 10**
```
replace any mention of '→' with '-'
```
> Cleaned up encoding artefacts in UI text and documentation.

---

**Prompt 11**
```
Please do all of the following:
1. Switch the default database from SQLite to PostgreSQL — The assignment requires MySQL or
   PostgreSQL; SQLite is not an accepted option. Remove SQLite as the default. PostgreSQL 15
   should be the database for both local development and production. Update app/core/config.py
   and any default DATABASE_URL references accordingly so that a fresh checkout with no .env
   file targets PostgreSQL, not SQLite.
2. I've added a docker-expert agent, use it for a Docker setup — Provide a docker-compose.yml
   that runs the full stack (db + backend + frontend) with a single `docker compose up --build`.
```
> Switched default DATABASE_URL to PostgreSQL, wrote `docker-compose.yml` with health checks,
> resource limits, and Nginx-served frontend.

---

**Prompt 12**
```
The View action currently opens a panel below the table instead of a proper centered modal
overlay with a dark backdrop — fix this. Also add an Edit button (only for active reservations)
that opens a similar modal allowing the user to update passenger details, with the same checkout
validations, calling PATCH /api/reservations/{id} on submit.
```
> Rewrote the reservation detail view as a `createPortal` modal with dark backdrop.
> Added Edit button and `EditReservationModal` component with checkout-level validations.
> Added `PATCH /api/reservations/{id}` backend endpoint and `update_reservation` service.

---

**Prompt 13**
```
Once user confirms a booking I want him to be redirected to the "My Reservations" table
```
> Changed post-booking navigation from `/confirmation` to `/reservations`.

---

**Prompt 14**
```
After confirming a booking in the "Enter your information" the user is redirected to the
"Select your Seats" page instead of the "My Reservations" page.

Also, the edit button in the my reservations page should give the user the possibility to
change the seat selection for the reservation, including adding or removing seats
```
> Fixed the redirect (React race condition between `navigate()` and Zustand `clearSelection()`).
> Rewrote `EditReservationModal` as a two-step flow: step 1 = seat selection (treating the
> reservation's own seats as re-selectable), step 2 = passenger details with pre-fill.

---

## Session 3 — Confirmation Page, Deployment, Minimal Setup

**Prompt 15**
```
/init
```
> Re-ran CLAUDE.md init to capture patterns from the previous session.

---

**Prompt 16**
```
Frontend not presenting Confirmation page once checkout is done, fix
```
> Identified that `navigate("/reservations")` had been set as the post-booking destination.
> Reverted to `navigate("/confirmation")` and added a Confirmation page.

---

**Prompt 17**
```
Validate the next flow is happening — User selects seats -> enters travellers info and saves ->
Confirmation page appears with the details (with two buttons - start new booking, My Reservations)
```
> End-to-end flow validation. Confirmed the confirmation page displayed reservation details
> and both action buttons ("Start New Booking" → `/`, "My Reservations" → `/reservations`).

---

**Prompt 18**
```
Deploy the app again
```
> Ran `docker compose up --build`. Identified that Docker Desktop was not running; started it
> and rebuilt all three containers (db, backend, frontend).

---

**Prompt 19**
```
The link provided - localhost:5173 is opening a different app from this computer, not SeatWise
```
> Diagnosed a port conflict: another local process (PID 36552) was bound to port 5173.
> Moved the Docker frontend port mapping from `5173:8080` to `3000:8080`.
> App now available at **http://localhost:3000**.

---

**Prompt 20**
```
User doesn't see a confirmation page after booking, he instead gets redirected to book another
flight. Fix this and take measurements to insure your change succeeded
```
> Root cause: calling `clearSelection()` in the same `onSuccess` block as `navigate("/confirmation")`
> caused `CheckoutPage`'s empty-seat guard (`<Navigate to="/" replace />`) to fire before React
> committed the route transition. Fix: removed `clearSelection` from `onSuccess`; moved it to a
> `useEffect` inside `ConfirmationPage` that runs after mount.

---

**Prompt 21**
```
Both Backend and Frontend services should be runnable locally with minimal setup. Validate that
the setup is indeed minimal and that clear instructions appear in the README file
```
> Restored SQLite as the local dev default (both `backend/.env` and `config.py`).
> Rewrote README with a clean "Local Development" section requiring only Python + Node — no
> database server needed. Docker section retained for PostgreSQL / production path.

---

**Prompt 22**
```
We changed from SQLite to PostgreSQL, so why didn't the tests sync with your test
```
> Explained: tests default to `sqlite+aiosqlite:///:memory:` (set in `conftest.py`) regardless
> of `backend/.env`. Added `TEST_DATABASE_URL` env var override and `drop_all` + `create_all`
> in the test fixture to handle PostgreSQL's persistent state between test runs.
> Added `ports: - "5432:5432"` to `docker-compose.yml` so the DB is reachable from the host.

---

**Prompt 23**
```
Validate setup is minimal as possible with PostgreSQL and is documented in the README
```
> Cross-checked README against `docker-compose.yml` and `backend/.env`.
> Fixed `CORS_ORIGINS` mismatch: `docker-compose.yml` had `5173` while the frontend runs on `3000`.
> Added `TEST_DATABASE_URL` override command to the README's Running Tests section.

---

## Session 4 — This Document

**Prompt 24**
```
Document the history chat with the AI prompts that I used to build the project
```
> Produced this file.

---

## What Was Built

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, React Router v6, TanStack Query v5, Zustand, Zod, Tailwind CSS, Vite |
| Backend | FastAPI, Python 3.11, SQLAlchemy 2 async, Pydantic v2, structlog |
| Database | SQLite (local dev, auto-created) / PostgreSQL 15 (Docker) |
| Testing (backend) | pytest, pytest-asyncio, httpx, SQLite in-memory |
| Testing (frontend) | Vitest, React Testing Library, Playwright |
| Deployment | Docker Compose — db + backend + Nginx-served frontend |

**Total sessions:** 4  
**Total user prompts:** 24
