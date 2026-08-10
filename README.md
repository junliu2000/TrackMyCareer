# Track My Career

A personal job-application tracking portal. Keeps track of the jobs you've applied to, the job description and URL, the cover letter you sent, application status, deadlines, interview rounds, and a running log of notes per job — so none of that gets lost across LinkedIn, Indeed, and everywhere else you're applying.

Single-user, login-protected. Full requirements live in [`project-scope.md`](./project-scope.md); implementation notes for future development live in [`CLAUDE.md`](./CLAUDE.md).

## Features

- **Dashboard** — summary cards (total applied, interviews, offers, rejected) and jobs with a deadline in the next 7 days.
- **All Jobs** — search, filter by status, sort by deadline/applied date, paginated (10/page), full add/edit/delete.
- **Interviews** — every interview round, linked to its job, full add/edit/delete.
- **Notes** — a running log per job, full add/edit/delete.
- **Companies** — list view with job count per company; deleting a company is blocked while any job still references it.

## Tech stack

**Backend**: Spring Boot 3, Java 21, Spring Data JPA, Spring Security (JWT auth), Flyway, Maven
**Frontend**: React, TypeScript, Vite, Tailwind CSS v4, shadcn/ui, Axios
**Database**: PostgreSQL, run locally via Docker Compose

## Getting started

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- JDK 21+
- Node.js + npm

### 1. Start Postgres

```
docker compose up -d
```

### 2. Run the backend

```
cd backend
./mvnw spring-boot:run
```

(`mvnw.cmd` instead of `./mvnw` on plain Windows `cmd`/PowerShell.) No separate Maven install needed — the wrapper handles it. Runs on `http://localhost:8080`.

On first run against a fresh database, one login account is seeded automatically from the `APP_ADMIN_USERNAME` / `APP_ADMIN_PASSWORD` env vars (dev defaults: `admin` / `admin` — change these before the app is reachable by anyone but you).

### 3. Run the frontend

```
cd frontend
npm install
npm run dev
```

Runs on `http://localhost:5173`.

### 4. Log in

Open `http://localhost:5173` and sign in with the seeded credentials.

## Repo layout

```
/backend            Spring Boot API
/frontend           React SPA
docker-compose.yml  Postgres for local development
project-scope.md    Requirements and data model
CLAUDE.md           Architecture notes for future development
```
