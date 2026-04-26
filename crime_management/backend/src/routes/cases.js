const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const { requireRankLevel } = require('../middleware/auth');
const {
    getCrimeTypeId,
    getOfficerId,
    ensureLocationId,
} = require('../utils/route-helpers');

// GET all cases (with optional filters)
router.get('/', async (req, res) => {
    try {
        const { status, priority, dept } = req.query;
        const result = await pool.query(
            'SELECT * FROM list_cases($1, $2, $3, NULL, NULL)',
            [status || null, priority || null, dept || null]
        );
        res.json({ success: true, data: result.rows });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET single case
router.get('/:id', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM get_case($1)', [req.params.id]
        );
        if (!result.rows.length)
            return res.status(404).json({ success: false, error: 'Not found' });
        res.json({ success: true, data: result.rows[0] });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// POST create case
router.post('/', requireRankLevel(4), async (req, res) => {
    try {
        const {
            case_number, title, description, incident_date,
            status, priority, crime_type_id, location_id,
            department_id, lead_officer_id,
            num, date, type, officer, loc, desc
        } = req.body;

        const resolvedDepartmentId = department_id || req.user.department_id;
        const resolvedCrimeTypeId = crime_type_id || await getCrimeTypeId(type);
        const resolvedLeadOfficerId = lead_officer_id || await getOfficerId(officer) || req.user.officer_id;
        const resolvedLocationId = location_id || await ensureLocationId(loc, resolvedDepartmentId);

        if (!resolvedCrimeTypeId) {
            return res.status(400).json({ success: false, error: 'Valid crime type is required' });
        }

        const result = await pool.query(
            `SELECT create_case($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) AS case_id`,
            [
                case_number || num,
                title,
                description || desc || title,
                incident_date || date,
                status || 'Open',
                priority || 'Normal',
                resolvedCrimeTypeId,
                resolvedLocationId,
                resolvedDepartmentId,
                resolvedLeadOfficerId,
            ]
        );

        await pool.query(
            `INSERT INTO case_officers (case_id, officer_id, role, assigned_on)
             VALUES ($1, $2, 'Lead Investigator', CURRENT_DATE)
             ON CONFLICT (case_id, officer_id) DO UPDATE SET role = EXCLUDED.role`,
            [result.rows[0].case_id, resolvedLeadOfficerId]
        );

        if (resolvedLeadOfficerId !== req.user.officer_id) {
            await pool.query(
                `INSERT INTO case_officers (case_id, officer_id, role, assigned_on)
                 VALUES ($1, $2, 'Reporting Officer', CURRENT_DATE)
                 ON CONFLICT (case_id, officer_id) DO NOTHING`,
                [result.rows[0].case_id, req.user.officer_id]
            );
        }

        res.status(201).json({ success: true, case_id: result.rows[0].case_id });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// PUT update case
router.put('/:id', requireRankLevel(4), async (req, res) => {
    try {
        const { title, description, status, priority, lead_officer_id, officer, desc, type, loc } = req.body;
        const resolvedLeadOfficerId = lead_officer_id || await getOfficerId(officer);
        const resolvedCrimeTypeId = type ? await getCrimeTypeId(type) : null;
        const resolvedLocationId = loc ? await ensureLocationId(loc, req.user.department_id) : null;

        if (resolvedCrimeTypeId || resolvedLocationId) {
            await pool.query(`
                UPDATE cases
                SET crime_type_id = COALESCE($1, crime_type_id),
                    location_id = COALESCE($2, location_id)
                WHERE case_id = $3
            `, [resolvedCrimeTypeId, resolvedLocationId, req.params.id]);
        }

        const result = await pool.query(
            `SELECT update_case($1,$2,$3,$4,$5,$6) AS updated`,
            [req.params.id, title, description || desc, status, priority, resolvedLeadOfficerId]
        );

        if (resolvedLeadOfficerId) {
            await pool.query(
                `INSERT INTO case_officers (case_id, officer_id, role, assigned_on)
                 VALUES ($1, $2, 'Lead Investigator', CURRENT_DATE)
                 ON CONFLICT (case_id, officer_id) DO UPDATE SET role = EXCLUDED.role`,
                [req.params.id, resolvedLeadOfficerId]
            );
        }

        res.json({ success: result.rows[0].updated });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// DELETE case
router.delete('/:id', requireRankLevel(4), async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT delete_case($1) AS deleted', [req.params.id]
        );
        res.json({ success: result.rows[0].deleted });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
