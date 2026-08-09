# Track My Career

# Problem

I'am actively job hunting. I search linkedin, indeed, and other job portals. The issue is that I often lose track of the jobs I've appled to, what the job description said, what URL it was listed at, what cover letter I submitted. And sometimes I plan to apply for a job later, but I missed the deadline

# Solution

Develop a personal job tacking portal where I can store job information, company details, application status, apply date, deadline, and everything else I need for my records

# User

Just me, single-user. No multi-tenancy needed for v1, but login/auth is required since the app may be reachable over the network.

# Feature

- A dashboard with summary cards showing: total applied, interviews, offers, rejected, and deadlines coming soon
- The dashbaord should also show jobs with upcoming deadlines (visible on dashboard only — no email/push reminders for v1)
- A separate all jobs page with 10 per page by default
- The all job page need to have search function
- The all jobs page should also support filtering by status and sorting by deadline/applied date
- Standard CRUD on jobs: add, edit, delete
- Dedicated Interviews page (separate from job detail, cross-linked to jobs)
- Dedicated Notes page (separate from job detail, cross-linked to jobs)
- Dedicated Company page (list/detail view, since JOBS.company_id is a foreign key)
- Reapplying to the same company/role later is tracked as a brand-new JOBS row (no dedupe logic needed)
- CSV export of jobs for backup/portability (nice-to-have, not blocking v1)

# Tech Stack

- Backend: Spring Boot 3, Java 21, Spring Data JPA (ORM), Spring Security (login/auth, JWT-based), Flyway (DB migrations)
- Frontend: React, TypeScript, Tailwind CSS v4, shadcn/ui, Axios (HTTP client)
- Database: PostgreSQL (run locally via Docker Compose — no native Postgres install needed)
- Build tool: Maven

# Prerequisites

- Docker Desktop is not currently installed on the dev machine — needs to be installed before scaffolding the project (required to run PostgreSQL locally via Docker Compose)

# Data

table:JOBS

id
job_title
job_description
cover_letter (plain text)
applied_status (enum: Wishlist, Applied, Interview, Offer, Rejected, Ghosted, Withdrawn)
applied_date
deadline (deadline to apply — no longer relevant once applied_date is set)
job_url
job_source (e.g. LinkedIn, Indeed, Referral)
salary_range (free-text string, e.g. "$120k-$150k")
company_id
user_id
created_at
updated_at

=============
table: COMPANY

id
company_name
about
created_at
updated_at

===============
table: INTERVIEWS (one row per interview round)

id
interview_date
round_name (e.g. Phone Screen, Technical, Final)
notes
job_id

===================
table: NOTES (multiple notes per job, running log)

id
note
created_at
job_id

===================
table: USERS

id
username
password_hash
created_at
