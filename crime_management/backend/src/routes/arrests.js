const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const { requireRankLevel } = require('../middleware/auth');
const { getCaseId, getOfficerId, getDepartmentLocationId } = require('../utils/route-helpers');

// GET arrests
router.get('/', async (req, res) => {
    try {
        const { case_id } = req.query;
        const result = await pool.query(
            'SELECT * FROM list_arrests($1)', [case_id || null]
        );
        res.json({ success: true, data: result.rows });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// CREATE arrest
router.post('/', requireRankLevel(3), async (req, res) => {
    try {
        const { suspect, case_id, officer, date, location, charges, caseNum, bail } = req.body;
        const resolvedCaseId = case_id || await getCaseId(caseNum);
        const resolvedOfficerId = await getOfficerId(officer) || req.user.officer_id;
        const resolvedLocationId = location || await getDepartmentLocationId(req.user.department_id);

        let suspectId = suspect;
        if (!/^\d+$/.test(String(suspect || ''))) {
            const suspectResult = await pool.query(`
                SELECT s.suspect_id
                FROM suspects s
                JOIN persons p ON p.person_id = s.person_id
                WHERE LOWER(p.first_name || ' ' || p.last_name) = LOWER($1)
                LIMIT 1
            `, [suspect]);
            suspectId = suspectResult.rows[0]?.suspect_id;
        }

        const result = await pool.query(
            'SELECT create_arrest($1,$2,$3,$4,$5,$6) AS id',
            [suspectId, resolvedCaseId, resolvedOfficerId, date, resolvedLocationId, charges]
        );

        if (bail) {
            await pool.query('SELECT update_arrest_bail($1,$2) AS updated', [result.rows[0].id, bail]);
        }

        res.json({ success: true, id: result.rows[0].id });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// UPDATE bail
router.put('/:id', requireRankLevel(3), async (req, res) => {
    try {
        const { bail, suspect, caseNum, officer, date, charges } = req.body;

        if (suspect || caseNum || officer || date || charges) {
            let suspectId = suspect;
            if (suspect && !/^\d+$/.test(String(suspect))) {
                const suspectResult = await pool.query(`
                    SELECT s.suspect_id
                    FROM suspects s
                    JOIN persons p ON p.person_id = s.person_id
                    WHERE LOWER(p.first_name || ' ' || p.last_name) = LOWER($1)
                    LIMIT 1
                `, [suspect]);
                suspectId = suspectResult.rows[0]?.suspect_id;
            }

            const resolvedCaseId = caseNum ? await getCaseId(caseNum) : null;
            const resolvedOfficerId = officer ? await getOfficerId(officer) : null;

            await pool.query(`
                UPDATE arrests
                SET suspect_id = COALESCE($1, suspect_id),
                    case_id = COALESCE($2, case_id),
                    arresting_officer = COALESCE($3, arresting_officer),
                    arrest_date = COALESCE($4, arrest_date),
                    charges = COALESCE($5, charges)
                WHERE arrest_id = $6
            `, [suspectId || null, resolvedCaseId, resolvedOfficerId, date || null, charges || null, req.params.id]);
        }

        const result = bail
            ? await pool.query('SELECT update_arrest_bail($1,$2) AS updated', [req.params.id, bail])
            : { rows: [{ updated: true }] };

        res.json({ success: result.rows[0].updated });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// DELETE arrest
router.delete('/:id', requireRankLevel(3), async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT delete_arrest($1) AS deleted', [req.params.id]
        );
        res.json({ success: result.rows[0].deleted });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
