-- ============================================================
-- CRIME MANAGEMENT SYSTEM - COMPLETE DATABASE SCHEMA
-- 22 Normalized Tables (3NF Compliant)
-- ============================================================

-- ─────────────────────────────────────────────────────────────
-- 1. COUNTRIES
-- ─────────────────────────────────────────────────────────────
CREATE TABLE countries (
    country_id   SERIAL PRIMARY KEY,
    country_name VARCHAR(100) NOT NULL UNIQUE,
    country_code CHAR(3)     NOT NULL UNIQUE
);

-- ─────────────────────────────────────────────────────────────
-- 2. STATES
-- ─────────────────────────────────────────────────────────────
CREATE TABLE states (
    state_id   SERIAL PRIMARY KEY,
    state_name VARCHAR(100) NOT NULL,
    country_id INT          NOT NULL REFERENCES countries(country_id) ON DELETE CASCADE,
    UNIQUE (state_name, country_id)
);

-- ─────────────────────────────────────────────────────────────
-- 3. CITIES
-- ─────────────────────────────────────────────────────────────
CREATE TABLE cities (
    city_id   SERIAL PRIMARY KEY,
    city_name VARCHAR(100) NOT NULL,
    state_id  INT          NOT NULL REFERENCES states(state_id) ON DELETE CASCADE,
    UNIQUE (city_name, state_id)
);

-- ─────────────────────────────────────────────────────────────
-- 4. LOCATIONS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE locations (
    location_id   SERIAL PRIMARY KEY,
    street_address VARCHAR(255),
    zip_code       VARCHAR(20),
    latitude       DECIMAL(9,6),
    longitude      DECIMAL(9,6),
    city_id        INT NOT NULL REFERENCES cities(city_id) ON DELETE RESTRICT
);

-- ─────────────────────────────────────────────────────────────
-- 5. DEPARTMENTS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE departments (
    department_id   SERIAL PRIMARY KEY,
    department_name VARCHAR(150) NOT NULL UNIQUE,
    jurisdiction    VARCHAR(100),
    contact_number  VARCHAR(20),
    location_id     INT REFERENCES locations(location_id) ON DELETE SET NULL
);

-- ─────────────────────────────────────────────────────────────
-- 6. RANKS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE ranks (
    rank_id    SERIAL PRIMARY KEY,
    rank_name  VARCHAR(80) NOT NULL UNIQUE,
    rank_level INT         NOT NULL   -- higher = more senior
);

-- ─────────────────────────────────────────────────────────────
-- 7. OFFICERS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE officers (
    officer_id    SERIAL PRIMARY KEY,
    badge_number  VARCHAR(30)  NOT NULL UNIQUE,
    first_name    VARCHAR(80)  NOT NULL,
    last_name     VARCHAR(80)  NOT NULL,
    date_of_birth DATE,
    gender        CHAR(1)      CHECK (gender IN ('M','F','O')),
    email         VARCHAR(150) UNIQUE,
    phone         VARCHAR(20),
    hire_date     DATE         NOT NULL DEFAULT CURRENT_DATE,
    status        VARCHAR(20)  NOT NULL DEFAULT 'Active'
                               CHECK (status IN ('Active','Suspended','Retired','Deceased')),
    password_hash VARCHAR(255),  -- bcrypt hashed password
    last_login    TIMESTAMP,
    rank_id       INT          NOT NULL REFERENCES ranks(rank_id) ON DELETE RESTRICT,
    department_id INT          NOT NULL REFERENCES departments(department_id) ON DELETE RESTRICT
);

-- ─────────────────────────────────────────────────────────────
-- 8. CRIME_CATEGORIES
-- ─────────────────────────────────────────────────────────────
CREATE TABLE crime_categories (
    category_id   SERIAL PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL UNIQUE,
    description   TEXT,
    severity_level VARCHAR(20) NOT NULL DEFAULT 'Moderate'
                    CHECK (severity_level IN ('Minor','Moderate','Serious','Severe','Capital'))
);

-- ─────────────────────────────────────────────────────────────
-- 9. CRIME_TYPES
-- ─────────────────────────────────────────────────────────────
CREATE TABLE crime_types (
    crime_type_id   SERIAL PRIMARY KEY,
    type_name       VARCHAR(150) NOT NULL UNIQUE,
    ipc_section     VARCHAR(50),          -- Indian Penal Code or relevant statute
    max_punishment  VARCHAR(100),
    category_id     INT NOT NULL REFERENCES crime_categories(category_id) ON DELETE RESTRICT
);

-- ─────────────────────────────────────────────────────────────
-- 10. CASES
-- ─────────────────────────────────────────────────────────────
CREATE TABLE cases (
    case_id          SERIAL PRIMARY KEY,
    case_number      VARCHAR(50)  NOT NULL UNIQUE,
    title            VARCHAR(255) NOT NULL,
    description      TEXT,
    incident_date    DATE         NOT NULL,
    reported_date    DATE         NOT NULL DEFAULT CURRENT_DATE,
    status           VARCHAR(30)  NOT NULL DEFAULT 'Open'
                     CHECK (status IN ('Open','Under Investigation','Closed','Cold','Referred')),
    priority         VARCHAR(20)  NOT NULL DEFAULT 'Normal'
                     CHECK (priority IN ('Low','Normal','High','Critical')),
    crime_type_id    INT          NOT NULL REFERENCES crime_types(crime_type_id) ON DELETE RESTRICT,
    location_id      INT          REFERENCES locations(location_id) ON DELETE SET NULL,
    department_id    INT          NOT NULL REFERENCES departments(department_id) ON DELETE RESTRICT,
    lead_officer_id  INT          REFERENCES officers(officer_id) ON DELETE SET NULL,
    created_at       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ─────────────────────────────────────────────────────────────
-- 11. PERSONS (victims, witnesses, suspects share this table)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE persons (
    person_id    SERIAL PRIMARY KEY,
    first_name   VARCHAR(80)  NOT NULL,
    last_name    VARCHAR(80)  NOT NULL,
    date_of_birth DATE,
    gender       CHAR(1)      CHECK (gender IN ('M','F','O')),
    nationality  VARCHAR(80),
    id_type      VARCHAR(50),
    id_number    VARCHAR(80),
    phone        VARCHAR(20),
    email        VARCHAR(150),
    address      TEXT,
    location_id  INT REFERENCES locations(location_id) ON DELETE SET NULL
);

-- ─────────────────────────────────────────────────────────────
-- 12. SUSPECTS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE suspects (
    suspect_id      SERIAL PRIMARY KEY,
    person_id       INT    NOT NULL REFERENCES persons(person_id) ON DELETE CASCADE,
    alias           VARCHAR(100),
    physical_desc   TEXT,
    criminal_history TEXT,
    threat_level    VARCHAR(20) DEFAULT 'Unknown'
                    CHECK (threat_level IN ('Unknown','Low','Medium','High','Extreme')),
    is_arrested     BOOLEAN     NOT NULL DEFAULT FALSE,
    arrest_date     DATE
);

-- ─────────────────────────────────────────────────────────────
-- 13. VICTIMS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE victims (
    victim_id     SERIAL PRIMARY KEY,
    person_id     INT    NOT NULL REFERENCES persons(person_id) ON DELETE CASCADE,
    injury_level  VARCHAR(30) DEFAULT 'None'
                  CHECK (injury_level IN ('None','Minor','Moderate','Severe','Fatal')),
    victim_type   VARCHAR(50) DEFAULT 'Individual'
                  CHECK (victim_type IN ('Individual','Organization','Government','Property'))
);

-- ─────────────────────────────────────────────────────────────
-- 14. WITNESSES
-- ─────────────────────────────────────────────────────────────
CREATE TABLE witnesses (
    witness_id         SERIAL PRIMARY KEY,
    person_id          INT    NOT NULL REFERENCES persons(person_id) ON DELETE CASCADE,
    is_anonymous       BOOLEAN NOT NULL DEFAULT FALSE,
    protection_needed  BOOLEAN NOT NULL DEFAULT FALSE,
    credibility_rating INT     CHECK (credibility_rating BETWEEN 1 AND 10)
);

-- ─────────────────────────────────────────────────────────────
-- 15. CASE_SUSPECTS (many-to-many)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE case_suspects (
    case_id    INT NOT NULL REFERENCES cases(case_id) ON DELETE CASCADE,
    suspect_id INT NOT NULL REFERENCES suspects(suspect_id) ON DELETE CASCADE,
    role       VARCHAR(80),
    added_on   DATE NOT NULL DEFAULT CURRENT_DATE,
    PRIMARY KEY (case_id, suspect_id)
);

-- ─────────────────────────────────────────────────────────────
-- 16. CASE_VICTIMS (many-to-many)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE case_victims (
    case_id   INT NOT NULL REFERENCES cases(case_id) ON DELETE CASCADE,
    victim_id INT NOT NULL REFERENCES victims(victim_id) ON DELETE CASCADE,
    PRIMARY KEY (case_id, victim_id)
);

-- ─────────────────────────────────────────────────────────────
-- 17. CASE_WITNESSES (many-to-many)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE case_witnesses (
    case_id      INT NOT NULL REFERENCES cases(case_id) ON DELETE CASCADE,
    witness_id   INT NOT NULL REFERENCES witnesses(witness_id) ON DELETE CASCADE,
    statement    TEXT,
    statement_date DATE,
    PRIMARY KEY (case_id, witness_id)
);

-- ─────────────────────────────────────────────────────────────
-- 18. CASE_OFFICERS (many-to-many assignment)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE case_officers (
    case_id     INT NOT NULL REFERENCES cases(case_id) ON DELETE CASCADE,
    officer_id  INT NOT NULL REFERENCES officers(officer_id) ON DELETE CASCADE,
    role        VARCHAR(80) NOT NULL DEFAULT 'Investigator',
    assigned_on DATE        NOT NULL DEFAULT CURRENT_DATE,
    PRIMARY KEY (case_id, officer_id)
);

-- ─────────────────────────────────────────────────────────────
-- 19. EVIDENCE
-- ─────────────────────────────────────────────────────────────
CREATE TABLE evidence (
    evidence_id     SERIAL PRIMARY KEY,
    case_id         INT          NOT NULL REFERENCES cases(case_id) ON DELETE CASCADE,
    evidence_type   VARCHAR(80)  NOT NULL,   -- e.g. Physical, Digital, Documentary
    description     TEXT         NOT NULL,
    collected_date  DATE         NOT NULL DEFAULT CURRENT_DATE,
    collected_by    INT          REFERENCES officers(officer_id) ON DELETE SET NULL,
    storage_location VARCHAR(255),
    chain_of_custody TEXT,
    status          VARCHAR(30)  NOT NULL DEFAULT 'Secured'
                    CHECK (status IN ('Secured','Analyzed','Submitted','Released','Destroyed'))
);

-- ─────────────────────────────────────────────────────────────
-- 20. ARRESTS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE arrests (
    arrest_id       SERIAL PRIMARY KEY,
    suspect_id      INT  NOT NULL REFERENCES suspects(suspect_id) ON DELETE CASCADE,
    case_id         INT  NOT NULL REFERENCES cases(case_id) ON DELETE CASCADE,
    arresting_officer INT REFERENCES officers(officer_id) ON DELETE SET NULL,
    arrest_date     DATE NOT NULL,
    arrest_location INT  REFERENCES locations(location_id) ON DELETE SET NULL,
    charges         TEXT,
    bail_status     VARCHAR(30) DEFAULT 'Pending'
                    CHECK (bail_status IN ('Pending','Granted','Denied','Revoked'))
);

-- ─────────────────────────────────────────────────────────────
-- 21. COURT_CASES
-- ─────────────────────────────────────────────────────────────
CREATE TABLE court_cases (
    court_case_id   SERIAL PRIMARY KEY,
    case_id         INT          NOT NULL REFERENCES cases(case_id) ON DELETE CASCADE,
    court_name      VARCHAR(200) NOT NULL,
    judge_name      VARCHAR(150),
    prosecutor      VARCHAR(150),
    defense_counsel VARCHAR(150),
    filing_date     DATE         NOT NULL DEFAULT CURRENT_DATE,
    hearing_date    DATE,
    verdict         VARCHAR(50)  CHECK (verdict IN ('Pending','Guilty','Not Guilty','Dismissed','Acquitted','Appealed')),
    verdict_date    DATE,
    sentence        TEXT
);

-- ─────────────────────────────────────────────────────────────
-- 22. CASE_NOTES (audit trail / investigation log)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE case_notes (
    note_id     SERIAL PRIMARY KEY,
    case_id     INT       NOT NULL REFERENCES cases(case_id) ON DELETE CASCADE,
    officer_id  INT       REFERENCES officers(officer_id) ON DELETE SET NULL,
    note_text   TEXT      NOT NULL,
    created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_internal BOOLEAN   NOT NULL DEFAULT TRUE
);

-- ============================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================
CREATE INDEX idx_cases_status         ON cases(status);
CREATE INDEX idx_cases_crime_type     ON cases(crime_type_id);
CREATE INDEX idx_cases_department     ON cases(department_id);
CREATE INDEX idx_cases_lead_officer   ON cases(lead_officer_id);
CREATE INDEX idx_officers_department  ON officers(department_id);
CREATE INDEX idx_officers_rank        ON officers(rank_id);
CREATE INDEX idx_evidence_case        ON evidence(case_id);
CREATE INDEX idx_arrests_suspect      ON arrests(suspect_id);
CREATE INDEX idx_arrests_case         ON arrests(case_id);
CREATE INDEX idx_court_case_case      ON court_cases(case_id);
CREATE INDEX idx_case_notes_case      ON case_notes(case_id);
CREATE INDEX idx_suspects_person      ON suspects(person_id);
CREATE INDEX idx_victims_person       ON victims(person_id);
CREATE INDEX idx_witnesses_person     ON witnesses(person_id);


-- ============================================================
-- SAMPLE SEED DATA
-- ============================================================
INSERT INTO countries VALUES (1,'India','IND');
INSERT INTO states VALUES (1,'Maharashtra',1);
INSERT INTO cities VALUES (1,'Mumbai',1);
INSERT INTO locations(street_address,city_id) VALUES ('Police Headquarters, CST Road',1);

INSERT INTO departments(department_name,jurisdiction,location_id)
  VALUES ('Mumbai Central Division','Greater Mumbai',1);

INSERT INTO ranks(rank_name,rank_level) VALUES
  ('Constable',1),('Head Constable',2),('Sub-Inspector',3),
  ('Inspector',4),('Deputy Superintendent',5),('Superintendent',6),
  ('Commissioner',7);

INSERT INTO crime_categories(category_name,severity_level) VALUES
  ('Violent Crime','Severe'),
  ('Property Crime','Moderate'),
  ('Cyber Crime','Serious'),
  ('Narcotics','Severe'),
  ('Financial Fraud','Serious'),
  ('Public Order','Minor');

INSERT INTO crime_types(type_name,ipc_section,max_punishment,category_id) VALUES
  ('Murder','IPC 302','Life Imprisonment or Death',1),
  ('Robbery','IPC 392','10 years rigorous imprisonment',2),
  ('Cyber Fraud','IT Act 66C','3 years imprisonment',3),
  ('Drug Trafficking','NDPS Act 20','Life Imprisonment',4),
  ('Bank Fraud','IPC 420','7 years imprisonment',5);