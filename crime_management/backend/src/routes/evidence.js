const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const { requireRankLevel } = require('../middleware/auth');
const { getCaseId, getOfficerId } = require('../utils/route-helpers');

// GET evidence by case
router.get('/', async (req, res) => {
    try {
        const { case_id } = req.query;
        const result = await pool.query(
            'SELECT * FROM list_evidence($1)', [case_id]
        );
        res.json({ success: true, data: result.rows });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// CREATE evidence
router.post('/', requireRankLevel(3), async (req, res) => {
    try {
        const { case_id, type, desc, date, officer, storage, chain, status, caseNum, by } = req.body;
        const resolvedCaseId = case_id || await getCaseId(caseNum);
        const resolvedOfficerId = await getOfficerId(officer || by) || req.user.officer_id;

        if (!resolvedCaseId) {
            return res.status(400).json({ success: false, error: 'Valid case number is required' });
        }

        const result = await pool.query(
            'SELECT create_evidence($1,$2,$3,$4,$5,$6,$7) AS id',
            [resolvedCaseId, type, desc, date, resolvedOfficerId, storage, chain || 'Chain intact']
        );

        if (status) {
            await pool.query(
                'SELECT update_evidence($1,$2,$3,$4) AS updated',
                [result.rows[0].id, status, storage || null, chain || null]
            );
        }

        res.json({ success: true, id: result.rows[0].id });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// UPDATE evidence
router.put('/:id', requireRankLevel(3), async (req, res) => {
    try {
        const { status, storage, chain, caseNum, type, desc, date, by } = req.body;
        const resolvedCaseId = caseNum ? await getCaseId(caseNum) : null;
        const resolvedOfficerId = by ? await getOfficerId(by) : null;

        await pool.query(`
            UPDATE evidence
            SET case_id = COALESCE($1, case_id),
                evidence_type = COALESCE($2, evidence_type),
                description = COALESCE($3, description),
                collected_date = COALESCE($4, collected_date),
                collected_by = COALESCE($5, collected_by)
            WHERE evidence_id = $6
        `, [resolvedCaseId, type || null, desc || null, date || null, resolvedOfficerId, req.params.id]);

        const result = await pool.query(
            'SELECT update_evidence($1,$2,$3,$4) AS updated',
            [req.params.id, status || null, storage || null, chain || null]
        );
        res.json({ success: result.rows[0].updated });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// DELETE evidence
router.delete('/:id', requireRankLevel(3), async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT delete_evidence($1) AS deleted', [req.params.id]
        );
        res.json({ success: result.rows[0].deleted });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
