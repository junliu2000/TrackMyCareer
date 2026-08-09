# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

Track My Career is a personal job-application tracking portal (single-user, login required). It stores jobs, companies, interview rounds, and running notes so the user can keep track of what they've applied to, application status, deadlines, and interview history. Full requirements and data model live in `project-scope.md` — read it before starting implementation work.

Current state: scaffold + JWT auth + dashboard. Entities, repositories, DB schema, login, and a read-only dashboard summary endpoint exist. There is no job/company/interview/note CRUD yet — all `jobs`/`company` rows currently have to be inserted by hand (e.g. via `docker exec ... psql`).

## Commands

Postgres must be running before starting the backend:

```
docker compose up -d          # start Postgres (repo root)
```

On first run against a fresh DB, the backend seeds one user account from `APP_ADMIN_USERNAME`/`APP_ADMIN_PASSWORD` env vars (dev defaults: `admin`/`admin` — see `AdminUserSeeder`). There is no registration flow; this is the only account.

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
- `entity/` — JPA entities: `User`, `Company`, `Job` (owns `ApplicationStatus` enum, `@ManyToOne` to both `Company` and `User`), `Interview` and `Note` (both `@ManyToOne` to `Job`). Plain hand-written getters/setters, not Lombok — Lombok's annotation processing silently no-ops on the JDK installed on this machine (JDK 25) with no compiler error, so it was dropped entirely rather than leave a flaky build. Revisit if the dev JDK changes.
- `repository/` — plain `JpaRepository<T, Long>` interfaces, one per entity, no custom queries yet beyond `UserRepository.findByUsername`.
- `security/` — `JwtService` (issue/parse/validate JWTs via `io.jsonwebtoken`), `UserDetailsServiceImpl`, `JwtAuthenticationFilter` (reads `Authorization: Bearer <token>`, populates `SecurityContextHolder`).
- `config/SecurityConfig.java` — stateless JWT auth: only `POST /api/auth/login` is `permitAll`, everything else requires a valid bearer token; unauthenticated requests get a plain `401` (custom `AuthenticationEntryPoint` — Spring's default falls back to `403`, which the frontend's Axios interceptor does *not* treat as a logout signal). Also owns CORS config (currently hardcoded to the Vite dev origin `http://localhost:5173` — update when the frontend gets a real deployment origin).
- `config/AdminUserSeeder.java` — `CommandLineRunner` that seeds the one user account on first boot if `users` is empty.
- `controller/AuthController.java` — `POST /api/auth/login`, `GET /api/auth/me` (the latter exists mainly as a protected smoke-test endpoint until real business endpoints exist).
- `service/DashboardService.java` + `controller/DashboardController.java` — `GET /api/dashboard/summary`, scoped to the authenticated user (resolved via `Authentication.getName()` → `UserRepository.findByUsername`, same pattern as `UserDetailsServiceImpl`). "Total applied" = all jobs except `WISHLIST`; "upcoming deadlines" = `WISHLIST`-style not-yet-applied jobs (`appliedDate IS NULL`) with a `deadline` in the next 7 days — `deadline` is defined as "deadline to apply" per `project-scope.md`, so it's ignored once `appliedDate` is set.
- `resources/db/migration/` — Flyway is the source of truth for schema (`spring.jpa.hibernate.ddl-auto: validate`, never `update`). Add new `V{n}__description.sql` files for schema changes; do not hand-edit `V1__init_schema.sql` after it has shipped.
- Postgres connection config (`localhost:5432/trackmycareer`, user/pass `trackmycareer`) lives in `application.yml` and mirrors `docker-compose.yml` — keep the two in sync.

**Frontend**:
- shadcn/ui components live in `src/components/ui/`; add more via the CLI rather than hand-rolling. The project uses the Radix-based `nova` preset.
- `src/lib/api.ts` exports a configured Axios instance reading `VITE_API_BASE_URL` (`.env`, currently `http://localhost:8080`); it attaches the JWT from `localStorage` (key `tmc_token`, see `src/lib/auth.ts`) to every request and redirects to `/login` on a `401` response.
- `src/components/RequireAuth.tsx` guards routes; `App.tsx` wraps the app in `BrowserRouter` with `/login` public and `/` (and everything else that gets added) behind `RequireAuth`.
- `src/types/index.ts` holds TS interfaces mirroring the backend entities — field names are camelCase to match the JSON Jackson will produce from the `snake_case`-in-DB / camelCase-in-Java entities. Keep these in sync manually when entity fields change (no shared codegen between backend/frontend).
- Tailwind v4 is wired via the `@tailwindcss/vite` plugin (not a PostCSS config file) — theme tokens live in `src/index.css`.
- Path alias `@/*` → `src/*` is configured in both `tsconfig*.json` and `vite.config.ts`; keep them in sync if changed.
