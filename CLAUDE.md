# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

Track My Career is a personal job-application tracking portal (single-user, login required). It stores jobs, companies, interview rounds, and running notes so the user can keep track of what they've applied to, application status, deadlines, and interview history. Full requirements and data model live in `project-scope.md` — read it before starting implementation work.

Current state: bare scaffold. Entities, repositories, DB schema, and project wiring exist; there is no business logic, no REST controllers, and no working authentication yet (Spring Security is configured to permit all requests as a placeholder — see the `TODO` in `SecurityConfig`).

## Commands

Postgres must be running before starting the backend:

```
docker compose up -d          # start Postgres (repo root)
```

Backend (`/backend`, Maven Wrapper — no global Maven needed):

```
./mvnw spring-boot:run        # run the app on :8080 (mvnw.cmd on Windows if not using Git Bash)
./mvnw test                   # run all tests
./mvnw test -Dtest=ClassName  # run a single test class
./mvnw compile                # compile only
```

Frontend (`/frontend`):

```
npm run dev                   # Vite dev server on :5173
npm run build                 # tsc -b && vite build
npx shadcn@latest add <name>  # add a shadcn/ui component
```

## Architecture

**Repo layout**: `/backend` (Spring Boot 3 / Java 21 API) and `/frontend` (React 19 / TypeScript / Vite SPA) are independent projects in one repo — no shared build tooling between them.

**Backend** (`com.trackmycareer`, package-by-layer):
- `entity/` — JPA entities: `User`, `Company`, `Job` (owns `ApplicationStatus` enum, `@ManyToOne` to both `Company` and `User`), `Interview` and `Note` (both `@ManyToOne` to `Job`).
- `repository/` — plain `JpaRepository<T, Long>` interfaces, one per entity, no custom queries yet.
- `config/SecurityConfig.java` — currently permit-all; replace with JWT auth per `project-scope.md`'s tech stack decision (`io.jsonwebtoken:jjwt-*` is already a dependency for this).
- `resources/db/migration/` — Flyway is the source of truth for schema (`spring.jpa.hibernate.ddl-auto: validate`, never `update`). Add new `V{n}__description.sql` files for schema changes; do not hand-edit `V1__init_schema.sql` after it has shipped.
- Postgres connection config (`localhost:5432/trackmycareer`, user/pass `trackmycareer`) lives in `application.yml` and mirrors `docker-compose.yml` — keep the two in sync.

**Frontend**:
- shadcn/ui components live in `src/components/ui/`; add more via the CLI rather than hand-rolling. The project uses the Radix-based `nova` preset.
- `src/lib/api.ts` exports a configured Axios instance reading `VITE_API_BASE_URL` (`.env`, currently `http://localhost:8080`).
- `src/types/index.ts` holds TS interfaces mirroring the backend entities — field names are camelCase to match the JSON Jackson will produce from the `snake_case`-in-DB / camelCase-in-Java entities. Keep these in sync manually when entity fields change (no shared codegen between backend/frontend).
- Tailwind v4 is wired via the `@tailwindcss/vite` plugin (not a PostCSS config file) — theme tokens live in `src/index.css`.
- Path alias `@/*` → `src/*` is configured in both `tsconfig*.json` and `vite.config.ts`; keep them in sync if changed.
