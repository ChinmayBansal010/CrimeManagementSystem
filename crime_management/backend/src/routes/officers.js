const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const { requireRankLevel } = require('../middleware/auth');
const { splitFullName, getRankId } = require('../utils/route-helpers');

async function getOfficerContext(officerId) {
    const result = await pool.query(`
        SELECT o.officer_id, o.department_id, o.rank_id, r.rank_name, r.rank_level
        FROM officers o
        JOIN ranks r ON r.rank_id = o.rank_id
        WHERE o.officer_id = $1
    `, [officerId]);

    return result.rows[0] || null;
}

// GET all officers
router.get('/', async (req, res) => {
    try {
        const { dept, status } = req.query;
        const result = await pool.query(
            'SELECT * FROM list_officers($1, $2)',
            [dept || null, status || null]
        );
        res.json({ success: true, data: result.rows });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET single officer
router.get('/:id', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM get_officer($1)', [req.params.id]
        );
        res.json({ success: true, data: result.rows[0] });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET officer workspace data scoped by role and department
router.get('/:id/workspace', async (req, res) => {
    try {
        const officerId = Number(req.params.id);
        if (!Number.isInteger(officerId)) {
            return res.status(400).json({ success: false, error: 'Invalid officer id' });
        }

        const officer = await getOfficerContext(officerId);
        if (!officer) {
            return res.status(404).json({ success: false, error: 'Officer not found' });
        }

        const departmentWideAccess = officer.rank_level >= 6;

        const casesQuery = departmentWideAccess ? `
            SELECT
                c.case_id,
                c.case_number,
                c.title,
                c.description,
                c.status,
                c.priority,
                c.incident_date,
                c.reported_date,
                c.updated_at,
                ct.type_name AS crime_type,
                COALESCE(lo.first_name || ' ' || lo.last_name, 'Unassigned') AS lead_officer,
                COALESCE(l.street_address || ', ' || ci.city_name, 'Unknown location') AS location,
                COALESCE(string_agg(DISTINCT co.role, ', ') FILTER (WHERE co.officer_id = $1), 'Department Oversight') AS officer_role
            FROM cases c
            JOIN crime_types ct ON ct.crime_type_id = c.crime_type_id
            LEFT JOIN officers lo ON lo.officer_id = c.lead_officer_id
            LEFT JOIN locations l ON l.location_id = c.location_id
            LEFT JOIN cities ci ON ci.city_id = l.city_id
            LEFT JOIN case_officers co ON co.case_id = c.case_id
            WHERE c.department_id = $2
            GROUP BY c.case_id, ct.type_name, lo.first_name, lo.last_name, l.street_address, ci.city_name
            ORDER BY c.incident_date DESC, c.case_id DESC
        ` : `
            SELECT
                c.case_id,
                c.case_number,
                c.title,
                c.description,
                c.status,
                c.priority,
                c.incident_date,
                c.reported_date,
                c.updated_at,
                ct.type_name AS crime_type,
                COALESCE(lo.first_name || ' ' || lo.last_name, 'Unassigned') AS lead_officer,
                COALESCE(l.street_address || ', ' || ci.city_name, 'Unknown location') AS location,
                COALESCE(string_agg(DISTINCT co.role, ', '), 'Lead Officer') AS officer_role
            FROM cases c
            JOIN crime_types ct ON ct.crime_type_id = c.crime_type_id
            LEFT JOIN officers lo ON lo.officer_id = c.lead_officer_id
            LEFT JOIN locations l ON l.location_id = c.location_id
            LEFT JOIN cities ci ON ci.city_id = l.city_id
            LEFT JOIN case_officers co ON co.case_id = c.case_id AND co.officer_id = $1
            WHERE c.lead_officer_id = $1
               OR EXISTS (
                    SELECT 1
                    FROM case_officers cox
                    WHERE cox.case_id = c.case_id
                      AND cox.officer_id = $1
               )
            GROUP BY c.case_id, ct.type_name, lo.first_name, lo.last_name, l.street_address, ci.city_name
            ORDER BY c.incident_date DESC, c.case_id DESC
        `;

        const caseParams = departmentWideAccess
            ? [officerId, officer.department_id]
            : [officerId];

        const casesResult = await pool.query(casesQuery, caseParams);
        const cases = casesResult.rows;
        const caseIds = cases.map((row) => row.case_id);

        const officersResult = await pool.query(`
            SELECT
                o.officer_id,
                o.badge_number,
                o.first_name,
                o.last_name,
                o.email,
                o.phone,
                o.status,
                o.hire_date,
                r.rank_name,
                COUNT(DISTINCT ac.case_id) AS active_cases
            FROM officers o
            JOIN ranks r ON r.rank_id = o.rank_id
            LEFT JOIN cases ac
                ON ac.department_id = o.department_id
               AND ac.status != 'Closed'
               AND (
                    ac.lead_officer_id = o.officer_id
                    OR EXISTS (
                        SELECT 1
                        FROM case_officers co
                        WHERE co.case_id = ac.case_id
                          AND co.officer_id = o.officer_id
                    )
               )
            WHERE o.department_id = $1
            GROUP BY o.officer_id, r.rank_name
            ORDER BY r.rank_name DESC, o.last_name, o.first_name
        `, [officer.department_id]);

        let suspects = [];
        let evidence = [];
        let arrests = [];
        let victims = [];
        let witnesses = [];

        if (caseIds.length) {
            const [suspectsResult, evidenceResult, arrestsResult, victimsResult, witnessesResult] = await Promise.all([
                pool.query(`
                    SELECT
                        s.suspect_id,
                        p.first_name,
                        p.last_name,
                        p.phone,
                        s.alias,
                        s.physical_desc,
                        s.criminal_history,
                        s.threat_level,
                        s.is_arrested,
                        s.arrest_date,
                        ARRAY_AGG(DISTINCT c.case_number ORDER BY c.case_number) AS case_numbers
                    FROM case_suspects cs
                    JOIN suspects s ON s.suspect_id = cs.suspect_id
                    JOIN persons p ON p.person_id = s.person_id
                    JOIN cases c ON c.case_id = cs.case_id
                    WHERE cs.case_id = ANY($1::int[])
                    GROUP BY
                        s.suspect_id,
                        p.first_name,
                        p.last_name,
                        p.phone,
                        s.alias,
                        s.physical_desc,
                        s.criminal_history,
                        s.threat_level,
                        s.is_arrested,
                        s.arrest_date
                    ORDER BY s.suspect_id DESC
                `, [caseIds]),
                pool.query(`
                    SELECT
                        e.evidence_id,
                        c.case_number,
                        e.evidence_type,
                        e.description,
                        e.collected_date,
                        e.status,
                        e.storage_location,
                        e.chain_of_custody,
                        COALESCE(o.first_name || ' ' || o.last_name, 'Unknown') AS collected_by
                    FROM evidence e
                    JOIN cases c ON c.case_id = e.case_id
                    LEFT JOIN officers o ON o.officer_id = e.collected_by
                    WHERE e.case_id = ANY($1::int[])
                    ORDER BY e.collected_date DESC, e.evidence_id DESC
                `, [caseIds]),
                pool.query(`
                    SELECT
                        a.arrest_id,
                        p.first_name || ' ' || p.last_name AS suspect_name,
                        c.case_number,
                        a.arrest_date,
                        a.charges,
                        a.bail_status,
                        COALESCE(o.first_name || ' ' || o.last_name, 'Unknown') AS arresting_officer
                    FROM arrests a
                    JOIN suspects s ON s.suspect_id = a.suspect_id
                    JOIN persons p ON p.person_id = s.person_id
                    JOIN cases c ON c.case_id = a.case_id
                    LEFT JOIN officers o ON o.officer_id = a.arresting_officer
                    WHERE a.case_id = ANY($1::int[])
                    ORDER BY a.arrest_date DESC, a.arrest_id DESC
                `, [caseIds]),
                pool.query(`
                    SELECT DISTINCT
                        v.victim_id,
                        p.first_name,
                        p.last_name,
                        p.phone,
                        v.injury_level,
                        v.victim_type,
                        c.case_number
                    FROM case_victims cv
                    JOIN victims v ON v.victim_id = cv.victim_id
                    JOIN persons p ON p.person_id = v.person_id
                    JOIN cases c ON c.case_id = cv.case_id
                    WHERE cv.case_id = ANY($1::int[])
                    ORDER BY v.victim_id DESC
                `, [caseIds]),
                pool.query(`
                    SELECT DISTINCT
                        w.witness_id,
                        p.first_name,
                        p.last_name,
                        cw.statement,
                        cw.statement_date,
                        w.credibility_rating,
                        w.is_anonymous,
                        w.protection_needed,
                        c.case_number
                    FROM case_witnesses cw
                    JOIN witnesses w ON w.witness_id = cw.witness_id
                    JOIN persons p ON p.person_id = w.person_id
                    JOIN cases c ON c.case_id = cw.case_id
                    WHERE cw.case_id = ANY($1::int[])
                    ORDER BY w.witness_id DESC
                `, [caseIds]),
            ]);

            suspects = suspectsResult.rows;
            evidence = evidenceResult.rows;
            arrests = arrestsResult.rows;
            victims = victimsResult.rows;
            witnesses = witnessesResult.rows;
        }

        res.json({
            success: true,
            data: {
                scope: departmentWideAccess ? 'department' : 'assigned',
                officer: {
                    officer_id: officer.officer_id,
                    department_id: officer.department_id,
                    rank_name: officer.rank_name,
                    rank_level: officer.rank_level,
                },
                cases,
                officers: officersResult.rows,
                suspects,
                evidence,
                arrests,
                victims,
                witnesses,
            },
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// CREATE officer
router.post('/', requireRankLevel(6), async (req, res) => {
    try {
        const { badge, first, last, dob, gender, email, phone, hire, rank, dept, name, status } = req.body;
        const fullName = splitFullName(name || `${first || ''} ${last || ''}`.trim());
        const rankId = await getRankId(rank);
        const departmentId = dept || req.user.department_id;

        const result = await pool.query(
            'SELECT create_officer($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) AS id',
            [
                badge,
                first || fullName.first,
                last || fullName.last,
                dob || null,
                gender || 'O',
                email || null,
                phone || null,
                hire || new Date().toISOString().split('T')[0],
                rankId,
                departmentId,
            ]
        );

        if (status && status !== 'Active') {
            await pool.query(
                'UPDATE officers SET status = $1 WHERE officer_id = $2',
                [status, result.rows[0].id]
            );
        }

        res.json({ success: true, id: result.rows[0].id });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// UPDATE officer
router.put('/:id', requireRankLevel(6), async (req, res) => {
    try {
        const { badge, first, last, email, phone, status, rank, dept, name } = req.body;
        const fullName = splitFullName(name || `${first || ''} ${last || ''}`.trim());
        const rankId = await getRankId(rank);
        const result = await pool.query(
            'SELECT update_officer($1,$2,$3,$4,$5,$6,$7,$8,$9) AS updated',
            [
                req.params.id,
                badge,
                first || fullName.first || null,
                last || fullName.last || null,
                email || null,
                phone || null,
                status || null,
                rankId,
                dept || null,
            ]
        );
        res.json({ success: result.rows[0].updated });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// DELETE officer
router.delete('/:id', requireRankLevel(6), async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT delete_officer($1) AS deleted', [req.params.id]
        );
        res.json({ success: result.rows[0].deleted });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
