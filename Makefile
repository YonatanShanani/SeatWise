PYTHON ?= python3
NPM    ?= npm

.PHONY: up down logs test-backend test-frontend e2e

## Start the full stack (PostgreSQL + backend + frontend) — only Docker required
up:
	docker compose up --build -d

## Stop all services and remove containers (keeps the pgdata volume)
down:
	docker compose down

## Stream logs from all services
logs:
	docker compose logs -f

## Run backend pytest suite (SQLite in-memory, no PostgreSQL required)
## On Windows use: make test-backend PYTHON="C:/path/to/python.exe"
test-backend:
	cd backend && $(PYTHON) -m pytest tests/ -v

## Run frontend Vitest unit/component tests
test-frontend:
	cd frontend && $(NPM) test

## Run Playwright E2E tests against the running stack (make up first)
e2e:
	cd frontend && BASE_URL=http://localhost:5173 $(NPM) run test:e2e
