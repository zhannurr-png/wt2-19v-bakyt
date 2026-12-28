DROP TABLE IF EXISTS applications, vacancies, companies;

CREATE TABLE companies (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name        varchar(100) NOT NULL UNIQUE,
    city        varchar(100) NOT NULL,
    website     text,
    created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE vacancies (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id          uuid NOT NULL REFERENCES companies (id) ON DELETE RESTRICT,
    title               varchar(100) NOT NULL,
    city                varchar(100) NOT NULL,
    employment          varchar(20) NOT NULL
                        CHECK (employment IN ('full-time', 'part-time', 'internship')),
    salary_from         numeric(12, 2) NOT NULL CHECK (salary_from >= 0),
    salary_to           numeric(12, 2) NOT NULL,
    salary_currency     varchar(3) NOT NULL DEFAULT 'KZT'
                        CHECK (salary_currency IN ('KZT', 'EUR')),
    remote              boolean NOT NULL DEFAULT false,
    deadline            date NOT NULL,
    max_applications    integer NOT NULL DEFAULT 50 CHECK (max_applications > 0),
    applications_count  integer NOT NULL DEFAULT 0,
    created_at          timestamptz NOT NULL DEFAULT now(),
    CHECK (salary_to >= salary_from),
    CHECK (applications_count BETWEEN 0 AND max_applications),
    UNIQUE (company_id, title, city)
);

CREATE TABLE applications (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    vacancy_id       uuid NOT NULL REFERENCES vacancies (id) ON DELETE RESTRICT,
    candidate_email  varchar(254) NOT NULL,
    status           varchar(20) NOT NULL DEFAULT 'submitted'
                     CHECK (status IN ('submitted', 'reviewing', 'accepted', 'rejected', 'withdrawn')),
    created_at       timestamptz NOT NULL DEFAULT now(),
    UNIQUE (vacancy_id, candidate_email)
);

CREATE INDEX vacancies_company_id_idx ON vacancies (company_id);
CREATE INDEX vacancies_title_idx ON vacancies (title);
CREATE INDEX applications_vacancy_id_idx ON applications (vacancy_id);