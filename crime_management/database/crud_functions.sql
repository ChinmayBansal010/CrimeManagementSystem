-- ============================================================
-- CRIME MANAGEMENT SYSTEM — FULL CRUD FUNCTIONS (PostgreSQL)
-- ============================================================


-- ────────────────────────────────────────────────────────────
-- HELPER: auto-update updated_at on cases
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION trg_cases_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = CURRENT_TIMESTAMP; RETURN NEW; END;
$$;

CREATE TRIGGER cases_updated_at
  BEFORE UPDATE ON cases
  FOR EACH ROW EXECUTE FUNCTION trg_cases_updated_at();


-- ============================================================
-- MODULE 1 : OFFICERS
-- ============================================================

-- CREATE
CREATE OR REPLACE FUNCTION create_officer(
    p_badge       VARCHAR, p_first  VARCHAR, p_last   VARCHAR,
    p_dob         DATE,    p_gender CHAR,    p_email  VARCHAR,
    p_phone       VARCHAR, p_hire   DATE,    p_rank   INT,
    p_dept        INT
) RETURNS INT LANGUAGE plpgsql AS $$
DECLARE v_id INT;
BEGIN
    INSERT INTO officers(badge_number,first_name,last_name,date_of_birth,
        gender,email,phone,hire_date,rank_id,department_id)
    VALUES(p_badge,p_first,p_last,p_dob,p_gender,p_email,p_phone,p_hire,p_rank,p_dept)
    RETURNING officer_id INTO v_id;
    RETURN v_id;
END;
$$;

-- READ (single)
CREATE OR REPLACE FUNCTION get_officer(p_id INT)
RETURNS TABLE(
    officer_id INT, badge_number VARCHAR, full_name TEXT,
    email VARCHAR, phone VARCHAR, status VARCHAR,
    rank_name VARCHAR, department_name VARCHAR
) LANGUAGE sql AS $$
    SELECT o.officer_id, o.badge_number,
           o.first_name || ' ' || o.last_name,
           o.email, o.phone, o.status,
           r.rank_name, d.department_name
    FROM officers o
    JOIN ranks r      ON r.rank_id      = o.rank_id
    JOIN departments d ON d.department_id = o.department_id
    WHERE o.officer_id = p_id;
$$;

-- READ (all / filtered)
CREATE OR REPLACE FUNCTION list_officers(p_dept INT DEFAULT NULL, p_status VARCHAR DEFAULT NULL)
RETURNS TABLE(
    officer_id INT, badge_number VARCHAR, full_name TEXT,
    rank_name VARCHAR, department_name VARCHAR, status VARCHAR
) LANGUAGE sql AS $$
    SELECT o.officer_id, o.badge_number,
           o.first_name || ' ' || o.last_name,
           r.rank_name, d.department_name, o.status
    FROM officers o
    JOIN ranks r       ON r.rank_id       = o.rank_id
    JOIN departments d ON d.department_id = o.department_id
    WHERE (p_dept   IS NULL OR o.department_id = p_dept)
      AND (p_status IS NULL OR o.status        = p_status)
    ORDER BY o.last_name, o.first_name;
$$;

-- UPDATE
CREATE OR REPLACE FUNCTION update_officer(
    p_id     INT,    p_badge  VARCHAR, p_first  VARCHAR,
    p_last   VARCHAR, p_email VARCHAR, p_phone  VARCHAR,
    p_status VARCHAR, p_rank  INT,     p_dept   INT
) RETURNS BOOLEAN LANGUAGE plpgsql AS $$
BEGIN
    UPDATE officers SET
        badge_number  = COALESCE(p_badge,  badge_number),
        first_name    = COALESCE(p_first,  first_name),
        last_name     = COALESCE(p_last,   last_name),
        email         = COALESCE(p_email,  email),
        phone         = COALESCE(p_phone,  phone),
        status        = COALESCE(p_status, status),
        rank_id       = COALESCE(p_rank,   rank_id),
        department_id = COALESCE(p_dept,   department_id)
    WHERE officer_id = p_id;
    RETURN FOUND;
END;
$$;

-- DELETE (soft: mark as Retired)
CREATE OR REPLACE FUNCTION delete_officer(p_id INT) RETURNS BOOLEAN LANGUAGE plpgsql AS $$
BEGIN
    UPDATE officers SET status = 'Retired' WHERE officer_id = p_id;
    RETURN FOUND;
END;
$$;


-- ============================================================
-- MODULE 2 : CASES
-- ============================================================

-- CREATE
CREATE OR REPLACE FUNCTION create_case(
    p_number    VARCHAR, p_title     VARCHAR, p_desc      TEXT,
    p_incident  DATE,    p_status    VARCHAR, p_priority  VARCHAR,
    p_crime_type INT,   p_location  INT,     p_dept      INT,
    p_lead      INT
) RETURNS INT LANGUAGE plpgsql AS $$
DECLARE v_id INT;
BEGIN
    INSERT INTO cases(case_number,title,description,incident_date,status,
        priority,crime_type_id,location_id,department_id,lead_officer_id)
    VALUES(p_number,p_title,p_desc,p_incident,p_status,p_priority,
        p_crime_type,p_location,p_dept,p_lead)
    RETURNING case_id INTO v_id;
    RETURN v_id;
END;
$$;

-- READ (single with joins)
CREATE OR REPLACE FUNCTION get_case(p_id INT)
RETURNS TABLE(
    case_id INT, case_number VARCHAR, title VARCHAR,
    status VARCHAR, priority VARCHAR, incident_date DATE,
    crime_type VARCHAR, category VARCHAR, department VARCHAR,
    lead_officer TEXT, location TEXT
) LANGUAGE sql AS $$
    SELECT c.case_id, c.case_number, c.title, c.status, c.priority,
           c.incident_date,
           ct.type_name, cc.category_name, d.department_name,
           o.first_name || ' ' || o.last_name,
           l.street_address || ', ' || ci.city_name
    FROM cases c
    JOIN crime_types      ct ON ct.crime_type_id = c.crime_type_id
    JOIN crime_categories cc ON cc.category_id   = ct.category_id
    JOIN departments       d ON d.department_id  = c.department_id
    LEFT JOIN officers     o ON o.officer_id     = c.lead_officer_id
    LEFT JOIN locations    l ON l.location_id    = c.location_id
    LEFT JOIN cities      ci ON ci.city_id       = l.city_id
    WHERE c.case_id = p_id;
$$;

-- READ (list with filters)
CREATE OR REPLACE FUNCTION list_cases(
    p_status    VARCHAR DEFAULT NULL,
    p_priority  VARCHAR DEFAULT NULL,
    p_dept      INT     DEFAULT NULL,
    p_from_date DATE    DEFAULT NULL,
    p_to_date   DATE    DEFAULT NULL
) RETURNS TABLE(
    case_id INT, case_number VARCHAR, title VARCHAR,
    status VARCHAR, priority VARCHAR, incident_date DATE,
    crime_type VARCHAR, lead_officer TEXT
) LANGUAGE sql AS $$
    SELECT c.case_id, c.case_number, c.title, c.status, c.priority,
           c.incident_date, ct.type_name,
           o.first_name || ' ' || o.last_name
    FROM cases c
    JOIN crime_types ct ON ct.crime_type_id = c.crime_type_id
    LEFT JOIN officers o ON o.officer_id    = c.lead_officer_id
    WHERE (p_status   IS NULL OR c.status        = p_status)
      AND (p_priority IS NULL OR c.priority      = p_priority)
      AND (p_dept     IS NULL OR c.department_id = p_dept)
      AND (p_from_date IS NULL OR c.incident_date >= p_from_date)
      AND (p_to_date   IS NULL OR c.incident_date <= p_to_date)
    ORDER BY c.incident_date DESC;
$$;

-- UPDATE
CREATE OR REPLACE FUNCTION update_case(
    p_id       INT,     p_title    VARCHAR, p_desc     TEXT,
    p_status   VARCHAR, p_priority VARCHAR, p_lead     INT
) RETURNS BOOLEAN LANGUAGE plpgsql AS $$
BEGIN
    UPDATE cases SET
        title            = COALESCE(p_title,    title),
        description      = COALESCE(p_desc,     description),
        status           = COALESCE(p_status,   status),
        priority         = COALESCE(p_priority, priority),
        lead_officer_id  = COALESCE(p_lead,     lead_officer_id)
    WHERE case_id = p_id;
    RETURN FOUND;
END;
$$;

-- DELETE
CREATE OR REPLACE FUNCTION delete_case(p_id INT) RETURNS BOOLEAN LANGUAGE plpgsql AS $$
BEGIN
    DELETE FROM cases WHERE case_id = p_id;
    RETURN FOUND;
END;
$$;


-- ============================================================
-- MODULE 3 : SUSPECTS
-- ============================================================

-- CREATE (creates person + suspect in one call)
CREATE OR REPLACE FUNCTION create_suspect(
    p_first   VARCHAR, p_last   VARCHAR,  p_dob       DATE,
    p_gender  CHAR,    p_phone  VARCHAR,  p_alias     VARCHAR,
    p_threat  VARCHAR, p_hist   TEXT,     p_phys_desc TEXT
) RETURNS INT LANGUAGE plpgsql AS $$
DECLARE v_person INT; v_suspect INT;
BEGIN
    INSERT INTO persons(first_name,last_name,date_of_birth,gender,phone)
    VALUES(p_first,p_last,p_dob,p_gender,p_phone)
    RETURNING person_id INTO v_person;

    INSERT INTO suspects(person_id,alias,physical_desc,criminal_history,threat_level)
    VALUES(v_person,p_alias,p_phys_desc,p_hist,p_threat)
    RETURNING suspect_id INTO v_suspect;

    RETURN v_suspect;
END;
$$;

-- READ
CREATE OR REPLACE FUNCTION get_suspect(p_id INT)
RETURNS TABLE(
    suspect_id INT, full_name TEXT, alias VARCHAR,
    threat_level VARCHAR, is_arrested BOOLEAN, arrest_date DATE,
    phone VARCHAR, physical_desc TEXT, criminal_history TEXT
) LANGUAGE sql AS $$
    SELECT s.suspect_id, p.first_name||' '||p.last_name,
           s.alias, s.threat_level, s.is_arrested, s.arrest_date,
           p.phone, s.physical_desc, s.criminal_history
    FROM suspects s JOIN persons p ON p.person_id = s.person_id
    WHERE s.suspect_id = p_id;
$$;

-- LIST
CREATE OR REPLACE FUNCTION list_suspects(p_case_id INT DEFAULT NULL)
RETURNS TABLE(
    suspect_id INT, full_name TEXT, alias VARCHAR,
    threat_level VARCHAR, is_arrested BOOLEAN
) LANGUAGE sql AS $$
    SELECT s.suspect_id, p.first_name||' '||p.last_name,
           s.alias, s.threat_level, s.is_arrested
    FROM suspects s
    JOIN persons p ON p.person_id = s.person_id
    LEFT JOIN case_suspects cs ON cs.suspect_id = s.suspect_id
    WHERE (p_case_id IS NULL OR cs.case_id = p_case_id)
    ORDER BY p.last_name;
$$;

-- UPDATE
CREATE OR REPLACE FUNCTION update_suspect(
    p_id      INT,    p_alias  VARCHAR, p_threat VARCHAR,
    p_hist    TEXT,   p_phys   TEXT,    p_arrested BOOLEAN,
    p_arr_date DATE
) RETURNS BOOLEAN LANGUAGE plpgsql AS $$
BEGIN
    UPDATE suspects SET
        alias           = COALESCE(p_alias,    alias),
        threat_level    = COALESCE(p_threat,   threat_level),
        criminal_history= COALESCE(p_hist,     criminal_history),
        physical_desc   = COALESCE(p_phys,     physical_desc),
        is_arrested     = COALESCE(p_arrested, is_arrested),
        arrest_date     = COALESCE(p_arr_date, arrest_date)
    WHERE suspect_id = p_id;
    RETURN FOUND;
END;
$$;

-- DELETE
CREATE OR REPLACE FUNCTION delete_suspect(p_id INT) RETURNS BOOLEAN LANGUAGE plpgsql AS $$
BEGIN
    DELETE FROM suspects WHERE suspect_id = p_id;
    RETURN FOUND;
END;
$$;


-- ============================================================
-- MODULE 4 : EVIDENCE
-- ============================================================

-- CREATE
CREATE OR REPLACE FUNCTION create_evidence(
    p_case_id    INT,    p_type     VARCHAR, p_desc       TEXT,
    p_collected  DATE,   p_officer  INT,     p_storage    VARCHAR,
    p_chain      TEXT
) RETURNS INT LANGUAGE plpgsql AS $$
DECLARE v_id INT;
BEGIN
    INSERT INTO evidence(case_id,evidence_type,description,collected_date,
        collected_by,storage_location,chain_of_custody)
    VALUES(p_case_id,p_type,p_desc,p_collected,p_officer,p_storage,p_chain)
    RETURNING evidence_id INTO v_id;
    RETURN v_id;
END;
$$;

-- READ LIST for a case
CREATE OR REPLACE FUNCTION list_evidence(p_case_id INT)
RETURNS TABLE(
    evidence_id INT, evidence_type VARCHAR, description TEXT,
    collected_date DATE, status VARCHAR, storage_location VARCHAR,
    collected_by TEXT
) LANGUAGE sql AS $$
    SELECT e.evidence_id, e.evidence_type, e.description,
           e.collected_date, e.status, e.storage_location,
           o.first_name||' '||o.last_name
    FROM evidence e
    LEFT JOIN officers o ON o.officer_id = e.collected_by
    WHERE e.case_id = p_case_id
    ORDER BY e.collected_date;
$$;

-- UPDATE
CREATE OR REPLACE FUNCTION update_evidence(
    p_id INT, p_status VARCHAR, p_storage VARCHAR, p_chain TEXT
) RETURNS BOOLEAN LANGUAGE plpgsql AS $$
BEGIN
    UPDATE evidence SET
        status           = COALESCE(p_status,  status),
        storage_location = COALESCE(p_storage, storage_location),
        chain_of_custody = COALESCE(p_chain,   chain_of_custody)
    WHERE evidence_id = p_id;
    RETURN FOUND;
END;
$$;

-- DELETE
CREATE OR REPLACE FUNCTION delete_evidence(p_id INT) RETURNS BOOLEAN LANGUAGE plpgsql AS $$
BEGIN
    DELETE FROM evidence WHERE evidence_id = p_id;
    RETURN FOUND;
END;
$$;


-- ============================================================
-- MODULE 5 : ARRESTS
-- ============================================================

-- CREATE
CREATE OR REPLACE FUNCTION create_arrest(
    p_suspect  INT,  p_case     INT,  p_officer  INT,
    p_date     DATE, p_location INT,  p_charges  TEXT
) RETURNS INT LANGUAGE plpgsql AS $$
DECLARE v_id INT;
BEGIN
    INSERT INTO arrests(suspect_id,case_id,arresting_officer,arrest_date,
        arrest_location,charges)
    VALUES(p_suspect,p_case,p_officer,p_date,p_location,p_charges)
    RETURNING arrest_id INTO v_id;

    UPDATE suspects SET is_arrested = TRUE, arrest_date = p_date
    WHERE suspect_id = p_suspect;

    RETURN v_id;
END;
$$;

-- READ LIST
CREATE OR REPLACE FUNCTION list_arrests(p_case_id INT DEFAULT NULL)
RETURNS TABLE(
    arrest_id INT, suspect_name TEXT, case_number VARCHAR,
    arrest_date DATE, charges TEXT, bail_status VARCHAR,
    arresting_officer TEXT
) LANGUAGE sql AS $$
    SELECT a.arrest_id, p.first_name||' '||p.last_name,
           c.case_number, a.arrest_date, a.charges,
           a.bail_status, o.first_name||' '||o.last_name
    FROM arrests a
    JOIN suspects s ON s.suspect_id = a.suspect_id
    JOIN persons  p ON p.person_id  = s.person_id
    JOIN cases    c ON c.case_id    = a.case_id
    LEFT JOIN officers o ON o.officer_id = a.arresting_officer
    WHERE (p_case_id IS NULL OR a.case_id = p_case_id)
    ORDER BY a.arrest_date DESC;
$$;

-- UPDATE bail status
CREATE OR REPLACE FUNCTION update_arrest_bail(p_id INT, p_bail VARCHAR)
RETURNS BOOLEAN LANGUAGE plpgsql AS $$
BEGIN
    UPDATE arrests SET bail_status = p_bail WHERE arrest_id = p_id;
    RETURN FOUND;
END;
$$;

-- DELETE
CREATE OR REPLACE FUNCTION delete_arrest(p_id INT) RETURNS BOOLEAN LANGUAGE plpgsql AS $$
BEGIN
    DELETE FROM arrests WHERE arrest_id = p_id;
    RETURN FOUND;
END;
$$;


-- ============================================================
-- MODULE 6 : COURT CASES
-- ============================================================

-- CREATE
CREATE OR REPLACE FUNCTION create_court_case(
    p_case_id   INT,    p_court     VARCHAR, p_judge     VARCHAR,
    p_prosecutor VARCHAR, p_defense  VARCHAR, p_hearing   DATE
) RETURNS INT LANGUAGE plpgsql AS $$
DECLARE v_id INT;
BEGIN
    INSERT INTO court_cases(case_id,court_name,judge_name,prosecutor,
        defense_counsel,hearing_date)
    VALUES(p_case_id,p_court,p_judge,p_prosecutor,p_defense,p_hearing)
    RETURNING court_case_id INTO v_id;
    RETURN v_id;
END;
$$;

-- UPDATE verdict
CREATE OR REPLACE FUNCTION update_court_verdict(
    p_id INT, p_verdict VARCHAR, p_verdict_date DATE, p_sentence TEXT
) RETURNS BOOLEAN LANGUAGE plpgsql AS $$
BEGIN
    UPDATE court_cases SET
        verdict      = p_verdict,
        verdict_date = p_verdict_date,
        sentence     = p_sentence
    WHERE court_case_id = p_id;
    RETURN FOUND;
END;
$$;

-- READ
CREATE OR REPLACE FUNCTION list_court_cases(p_case_id INT DEFAULT NULL)
RETURNS TABLE(
    court_case_id INT, case_number VARCHAR, court_name VARCHAR,
    judge_name VARCHAR, hearing_date DATE, verdict VARCHAR, verdict_date DATE
) LANGUAGE sql AS $$
    SELECT cc.court_case_id, c.case_number, cc.court_name,
           cc.judge_name, cc.hearing_date, cc.verdict, cc.verdict_date
    FROM court_cases cc
    JOIN cases c ON c.case_id = cc.case_id
    WHERE (p_case_id IS NULL OR cc.case_id = p_case_id)
    ORDER BY cc.filing_date DESC;
$$;

-- DELETE
CREATE OR REPLACE FUNCTION delete_court_case(p_id INT) RETURNS BOOLEAN LANGUAGE plpgsql AS $$
BEGIN
    DELETE FROM court_cases WHERE court_case_id = p_id;
    RETURN FOUND;
END;
$$;


-- ============================================================
-- MODULE 7 : CASE NOTES
-- ============================================================

-- CREATE
CREATE OR REPLACE FUNCTION add_case_note(
    p_case INT, p_officer INT, p_text TEXT, p_internal BOOLEAN DEFAULT TRUE
) RETURNS INT LANGUAGE plpgsql AS $$
DECLARE v_id INT;
BEGIN
    INSERT INTO case_notes(case_id,officer_id,note_text,is_internal)
    VALUES(p_case,p_officer,p_text,p_internal)
    RETURNING note_id INTO v_id;
    RETURN v_id;
END;
$$;

-- READ
CREATE OR REPLACE FUNCTION list_case_notes(p_case_id INT)
RETURNS TABLE(
    note_id INT, note_text TEXT, created_at TIMESTAMP,
    officer_name TEXT, is_internal BOOLEAN
) LANGUAGE sql AS $$
    SELECT n.note_id, n.note_text, n.created_at,
           o.first_name||' '||o.last_name, n.is_internal
    FROM case_notes n
    LEFT JOIN officers o ON o.officer_id = n.officer_id
    WHERE n.case_id = p_case_id
    ORDER BY n.created_at DESC;
$$;

-- UPDATE
CREATE OR REPLACE FUNCTION update_case_note(p_id INT, p_text TEXT)
RETURNS BOOLEAN LANGUAGE plpgsql AS $$
BEGIN
    UPDATE case_notes SET note_text = p_text WHERE note_id = p_id;
    RETURN FOUND;
END;
$$;

-- DELETE
CREATE OR REPLACE FUNCTION delete_case_note(p_id INT) RETURNS BOOLEAN LANGUAGE plpgsql AS $$
BEGIN
    DELETE FROM case_notes WHERE note_id = p_id;
    RETURN FOUND;
END;
$$;


-- ============================================================
-- MODULE 8 : DASHBOARD / ANALYTICS VIEWS
-- ============================================================

-- Cases by status summary
CREATE OR REPLACE VIEW vw_cases_by_status AS
    SELECT status, COUNT(*) AS total,
           ROUND(COUNT(*)*100.0/SUM(COUNT(*)) OVER(),2) AS pct
    FROM cases GROUP BY status;

-- Crime type frequency
CREATE OR REPLACE VIEW vw_crime_frequency AS
    SELECT ct.type_name, cc.category_name, COUNT(c.case_id) AS total_cases
    FROM cases c
    JOIN crime_types      ct ON ct.crime_type_id = c.crime_type_id
    JOIN crime_categories cc ON cc.category_id   = ct.category_id
    GROUP BY ct.type_name, cc.category_name
    ORDER BY total_cases DESC;

-- Officer caseload
CREATE OR REPLACE VIEW vw_officer_caseload AS
    SELECT o.officer_id,
           o.first_name||' '||o.last_name AS officer_name,
           r.rank_name, d.department_name,
           COUNT(c.case_id) AS active_cases
    FROM officers o
    JOIN ranks r       ON r.rank_id       = o.rank_id
    JOIN departments d ON d.department_id = o.department_id
    LEFT JOIN cases c  ON c.lead_officer_id = o.officer_id AND c.status != 'Closed'
    GROUP BY o.officer_id, officer_name, r.rank_name, d.department_name
    ORDER BY active_cases DESC;

-- Monthly case trend
CREATE OR REPLACE VIEW vw_monthly_case_trend AS
    SELECT DATE_TRUNC('month', reported_date)::DATE AS month,
           COUNT(*) AS new_cases
    FROM cases
    GROUP BY month ORDER BY month;