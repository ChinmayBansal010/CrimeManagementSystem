const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const { requireRankLevel } = require('../middleware/auth');
const { splitFullName, syncSerialSequence } = require('../utils/route-helpers');

// GET all suspects with person details
router.get('/', async (req, res) => {
    try {
        const { case_id, threat_level } = req.query;
        let query = `
            SELECT 
                s.suspect_id, p.person_id, p.first_name, p.last_name,
                p.date_of_birth, p.gender, p.phone, p.email,
                s.alias, s.physical_desc, s.criminal_history, 
                s.threat_level, s.is_arrested, s.arrest_date
            FROM suspects s
            JOIN persons p ON s.person_id = p.person_id
            WHERE 1=1
        `;
        let params = [];

        if (case_id) {
            query += ` AND s.suspect_id IN (SELECT suspect_id FROM case_suspects WHERE case_id = $${params.length + 1})`;
            params.push(case_id);
        }

        if (threat_level) {
            query += ` AND s.threat_level = $${params.length + 1}`;
            params.push(threat_level);
        }

        query += ' ORDER BY s.suspect_id DESC LIMIT 100';
        const result = await pool.query(query, params);
        res.json({ success: true, data: result.rows });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET single suspect
router.get('/:id', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT s.suspect_id, p.person_id, p.first_name, p.last_name,
                   p.date_of_birth, p.gender, p.phone, p.email,
                   s.alias, s.physical_desc, s.criminal_history, 
                   s.threat_level, s.is_arrested, s.arrest_date
            FROM suspects s
            JOIN persons p ON s.person_id = p.person_id
            WHERE s.suspect_id = $1
        `, [req.params.id]);

        if (!result.rows.length)
            return res.status(404).json({ success: false, error: 'Not found' });
        res.json({ success: true, data: result.rows[0] });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// POST create suspect
router.post('/', requireRankLevel(3), async (req, res) => {
    try {
        const { first, last, dob, gender, phone, alias, threat, history, phys, name, desc, arrested } = req.body;
        const fullName = splitFullName(name || `${first || ''} ${last || ''}`.trim());
        await syncSerialSequence('persons', 'person_id');

        const result = await pool.query(
            'SELECT create_suspect($1,$2,$3,$4,$5,$6,$7,$8,$9) AS id',
            [
                first || fullName.first,
                last || fullName.last,
                dob || null,
                gender || 'O',
                phone || null,
                alias || null,
                threat || 'Unknown',
                history || null,
                phys || desc || null,
            ]
        );

        if (arrested !== undefined) {
            await pool.query(
                'UPDATE suspects SET is_arrested = $1 WHERE suspect_id = $2',
                [arrested, result.rows[0].id]
            );
        }

        res.json({ success: true, id: result.rows[0].id });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// UPDATE suspect
router.put('/:id', requireRankLevel(3), async (req, res) => {
    try {
        const { alias, threat, history, phys, arrested, date, desc } = req.body;
        const result = await pool.query(
            'SELECT update_suspect($1,$2,$3,$4,$5,$6,$7) AS updated',
            [req.params.id, alias, threat, history, phys || desc, arrested, date]
        );
        res.json({ success: result.rows[0].updated });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// DELETE suspect
router.delete('/:id', requireRankLevel(3), async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT delete_suspect($1) AS deleted', [req.params.id]
        );
        res.json({ success: result.rows[0].deleted });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
