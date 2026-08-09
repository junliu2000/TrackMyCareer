CREATE TABLE users (
    id            BIGSERIAL PRIMARY KEY,
    username      VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE company (
    id           BIGSERIAL PRIMARY KEY,
    company_name VARCHAR(255) NOT NULL,
    about        TEXT,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE jobs (
    id              BIGSERIAL PRIMARY KEY,
    job_title       VARCHAR(255) NOT NULL,
    job_description TEXT,
    cover_letter    TEXT,
    applied_status  VARCHAR(20) NOT NULL
        CHECK (applied_status IN ('WISHLIST', 'APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED', 'GHOSTED', 'WITHDRAWN')),
    applied_date    DATE,
    deadline        DATE,
    job_url         VARCHAR(2048),
    job_source      VARCHAR(255),
    salary_range    VARCHAR(255),
    company_id      BIGINT NOT NULL REFERENCES company (id),
    user_id         BIGINT NOT NULL REFERENCES users (id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE interviews (
    id             BIGSERIAL PRIMARY KEY,
    interview_date TIMESTAMPTZ,
    round_name     VARCHAR(255),
    notes          TEXT,
    job_id         BIGINT NOT NULL REFERENCES jobs (id)
);

CREATE TABLE notes (
    id         BIGSERIAL PRIMARY KEY,
    note       TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    job_id     BIGINT NOT NULL REFERENCES jobs (id)
);

CREATE INDEX idx_jobs_company_id ON jobs (company_id);
CREATE INDEX idx_jobs_user_id ON jobs (user_id);
CREATE INDEX idx_interviews_job_id ON interviews (job_id);
CREATE INDEX idx_notes_job_id ON notes (job_id);
