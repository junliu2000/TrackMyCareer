# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

Track My Career is a personal job-application tracking portal (single-user, login required). It stores jobs, companies, interview rounds, and running notes so the user can keep track of what they've applied to, application status, deadlines, and interview history. Full requirements and data model live in `project-scope.md` — read it before starting implementation work.

Current state: scaffold + JWT auth + dashboard + Job/Interview/Note CRUD. Entities, repositories, DB schema, login, dashboard, and full management of jobs, interviews, and notes all exist. There is no dedicated Company page yet (companies are created implicitly via the job form's find-or-create) — that's the only piece of `project-scope.md` left unbuilt.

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
- `repository/` — plain `JpaRepository<T, Long>` interfaces, one per entity, plus `UserRepository.findByUsername`, `CompanyRepository.findByCompanyNameIgnoreCase` (backs the job form's find-or-create), `JobRepository` extends `JpaSpecificationExecutor<Job>` for the combinable search/status filters in `JobSpecifications` (used by `JobService.list`), and `InterviewRepository.findByJobUserIdOrderByInterviewDateAsc` / `NoteRepository.findByJobUserIdOrderByCreatedAtDesc` — Spring Data resolves these nested `*.job.user.id` paths automatically (no `@Query` needed); the same mechanism one hop shallower already backs `JobRepository`'s `*ByUserId*` methods.
- `security/` — `JwtService` (issue/parse/validate JWTs via `io.jsonwebtoken`), `UserDetailsServiceImpl`, `JwtAuthenticationFilter` (reads `Authorization: Bearer <token>`, populates `SecurityContextHolder`).
- `config/SecurityConfig.java` — stateless JWT auth: only `POST /api/auth/login` is `permitAll`, everything else requires a valid bearer token; unauthenticated requests get a plain `401` (custom `AuthenticationEntryPoint` — Spring's default falls back to `403`, which the frontend's Axios interceptor does *not* treat as a logout signal). Also owns CORS config (currently hardcoded to the Vite dev origin `http://localhost:5173` — update when the frontend gets a real deployment origin).
- `config/AdminUserSeeder.java` — `CommandLineRunner` that seeds the one user account on first boot if `users` is empty.
- `controller/AuthController.java` — `POST /api/auth/login`, `GET /api/auth/me` (the latter exists mainly as a protected smoke-test endpoint until real business endpoints exist).
- `service/DashboardService.java` + `controller/DashboardController.java` — `GET /api/dashboard/summary`, scoped to the authenticated user (resolved via `Authentication.getName()` → `UserRepository.findByUsername`, same pattern as `UserDetailsServiceImpl`). "Total applied" = all jobs except `WISHLIST`; "upcoming deadlines" = `WISHLIST`-style not-yet-applied jobs (`appliedDate IS NULL`) with a `deadline` in the next 7 days — `deadline` is defined as "deadline to apply" per `project-scope.md`, so it's ignored once `appliedDate` is set.
- `service/JobService.java` + `controller/JobController.java` — `GET/POST/PUT/DELETE /api/jobs`, all scoped and ownership-checked the same way (mismatched/missing job on update or delete returns `404` via `ResponseStatusException`, not `403` — avoids leaking existence of other users' jobs). `GET` combines optional `search` (title-or-company, case-insensitive) and `status` query params with Spring Data `Pageable` (default page size 10, set in `application.yml`) via `JobSpecifications`. Create/update resolve the `Company` by name case-insensitively and create it if it doesn't exist yet — this is the only way `company` rows get created right now. `GET /api/jobs/options` returns a lightweight unpaged `{id, jobTitle, companyName}` list (`JobOptionResponse`) for populating job-picker dropdowns elsewhere (e.g. the interview form) without pulling paginated full `JobResponse` objects.
- `service/InterviewService.java` + `controller/InterviewController.java` — `GET/POST/PUT/DELETE /api/interviews`, same ownership-check shape as `JobService` but one level indirect: an interview's owner is `interview.getJob().getUser()`, checked in `loadOwnedInterview`. Create/update additionally validate the referenced `jobId` belongs to the current user (`loadOwnedJob`) — an interview can't be attached to someone else's (or a nonexistent) job. `GET` returns a flat list (no pagination — interview volume is small per user) sorted by `interviewDate` ascending, `NULL`s last (Postgres default for `ASC`).
- `service/NoteService.java` + `controller/NoteController.java` — same shape again (`GET/POST/PUT/DELETE /api/notes`, `loadOwnedNote`/`loadOwnedJob` ownership checks). Sorted `createdAt` descending (newest-first, unlike Interview's ascending) since it reads as a log. Notes are editable despite the `notes` table having no `updated_at` column — `update` just doesn't bump any timestamp, which is fine since nothing depends on it.
- `resources/db/migration/` — Flyway is the source of truth for schema (`spring.jpa.hibernate.ddl-auto: validate`, never `update`). Add new `V{n}__description.sql` files for schema changes; do not hand-edit `V1__init_schema.sql` after it has shipped.
- Postgres connection config (`localhost:5432/trackmycareer`, user/pass `trackmycareer`) lives in `application.yml` and mirrors `docker-compose.yml` — keep the two in sync.

**Frontend**:
- shadcn/ui components live in `src/components/ui/`; add more via the CLI rather than hand-rolling. The project uses the Radix-based `nova` preset.
- `src/lib/api.ts` exports a configured Axios instance reading `VITE_API_BASE_URL` (`.env`, currently `http://localhost:8080`); it attaches the JWT from `localStorage` (key `tmc_token`, see `src/lib/auth.ts`) to every request and redirects to `/login` on a `401` response.
- `src/components/RequireAuth.tsx` guards routes and doubles as a layout route (renders `<Outlet/>` when no `children` given). `App.tsx` nests routes: `/login` is public; everything else sits under `RequireAuth` → `AppLayout` (nav + log-out, `src/components/AppLayout.tsx`) → an `<Outlet/>`. Add new authenticated pages as children of that layout route rather than wrapping each page element by hand.
- `src/types/index.ts` holds TS interfaces matching backend API DTOs (`JobDto`/`JobFormValues` mirror `JobResponse`/`JobRequest`, not the raw JPA entities — field names are camelCase to match Jackson's JSON), plus a generic `Page<T>` matching Spring Data's `Page` JSON shape. Keep these in sync manually when DTOs change (no shared codegen between backend/frontend).
- `src/pages/JobsPage.tsx` + `src/components/JobFormDialog.tsx` — the job list/search/filter/sort/pagination and the shared add/edit modal. Add/edit is a dialog, not a route, by design (see `project-scope.md` context) — this pattern is now used consistently across Jobs/Interviews/Notes.
- `src/pages/InterviewsPage.tsx` + `src/components/InterviewFormDialog.tsx` — same dialog-based CRUD pattern as Jobs, but a flat unpaginated list (no search/filter) since interview volume is small, and the form's job picker is a `Select` populated from `GET /api/jobs/options` rather than free text (unlike the job form's company field, an interview's job must already exist). The date/time input is `type="datetime-local"`; `toDatetimeLocalValue`/the inline ISO conversion in `handleSubmit` convert between its local-time string and the ISO `Instant` string the API expects — there's no shared date library, so replicate this pattern rather than adding one for a single input.
- `src/pages/NotesPage.tsx` + `src/components/NoteFormDialog.tsx` — the simplest of the three CRUD pages: same job-`Select` + dialog pattern as Interviews, but just one text field (no date picker — `createdAt` is server-set and shown read-only).
- Tailwind v4 is wired via the `@tailwindcss/vite` plugin (not a PostCSS config file) — theme tokens live in `src/index.css`.
- Path alias `@/*` → `src/*` is configured in both `tsconfig*.json` and `vite.config.ts`; keep them in sync if changed.
