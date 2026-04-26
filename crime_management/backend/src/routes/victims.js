const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const { requireRankLevel } = require('../middleware/auth');
const { splitFullName, getCaseId, syncSerialSequence } = require('../utils/route-helpers');

// GET all victims with full details
router.get('/', async (req, res) => {
    try {
        const { case_id, injury_level } = req.query;
        let query = `
            SELECT 
                v.victim_id,
                p.person_id,
                p.first_name,
                p.last_name,
                p.date_of_birth,
                p.gender,
                p.nationality,
                p.id_number,
                p.phone,
                p.email,
                v.injury_level,
                v.victim_type
            FROM victims v
            JOIN persons p ON v.person_id = p.person_id
            WHERE 1=1
        `;
        let params = [];

        if (case_id) {
            query += ` AND v.victim_id IN (SELECT victim_id FROM case_victims WHERE case_id = $1)`;
            params.push(case_id);
        }

        if (injury_level) {
            query += ` AND v.injury_level = $${params.length + 1}`;
            params.push(injury_level);
        }

        query += ' ORDER BY v.victim_id DESC';
        const result = await pool.query(query, params);
        res.json({ success: true, data: result.rows });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET single victim with full details
router.get('/:id', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                v.victim_id,
                p.person_id,
                p.first_name,
                p.last_name,
                p.date_of_birth,
                p.gender,
                p.nationality,
                p.id_number,
                p.phone,
                p.email,
                v.injury_level,
                v.victim_type
            FROM victims v
            JOIN persons p ON v.person_id = p.person_id
            WHERE v.victim_id = $1
        `, [req.params.id]);

        if (!result.rows.length)
            return res.status(404).json({ success: false, error: 'Victim not found' });
        res.json({ success: true, data: result.rows[0] });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

function normalizeVictimType(value) {
    if (!value) return null;
    return value === 'Organisation' ? 'Organization' : value;
}

function normalizeInjury(value) {
    if (!value) return null;
    if (value === 'Serious') return 'Severe';
    if (value === 'Critical') return 'Fatal';
    return value;
}

// CREATE victim
router.post('/', requireRankLevel(3), async (req, res) => {
    const client = await pool.connect();
    try {
        const { name, phone, injury, type, caseNum } = req.body;
        const { first, last } = splitFullName(name);
        const caseId = await getCaseId(caseNum);

        if (!caseId) {
            return res.status(400).json({ success: false, error: 'Valid case number is required' });
        }

        await client.query('BEGIN');
        await syncSerialSequence(client, 'persons', 'person_id');

        const personResult = await client.query(`
            INSERT INTO persons (first_name, last_name, phone)
            VALUES ($1, $2, $3)
            RETURNING person_id
        `, [first, last, phone || null]);

        const victimResult = await client.query(`
            INSERT INTO victims (person_id, injury_level, victim_type)
            VALUES ($1, $2, $3)
            RETURNING victim_id
        `, [personResult.rows[0].person_id, normalizeInjury(injury) || 'None', normalizeVictimType(type) || 'Individual']);

        await client.query(`
            INSERT INTO case_victims (case_id, victim_id)
            VALUES ($1, $2)
            ON CONFLICT (case_id, victim_id) DO NOTHING
        `, [caseId, victimResult.rows[0].victim_id]);

        await client.query('COMMIT');
        res.status(201).json({ success: true, id: victimResult.rows[0].victim_id });
    } catch (err) {
        await client.query('ROLLBACK');
        res.status(500).json({ success: false, error: err.message });
    } finally {
        client.release();
    }
});

// UPDATE victim
router.put('/:id', requireRankLevel(3), async (req, res) => {
    const client = await pool.connect();
    try {
        const { name, phone, injury, type, caseNum } = req.body;
        const { first, last } = splitFullName(name || '');
        const caseId = caseNum ? await getCaseId(caseNum) : null;

        await client.query('BEGIN');
        await client.query(`
            UPDATE persons
            SET first_name = COALESCE($1, first_name),
                last_name = COALESCE($2, last_name),
                phone = COALESCE($3, phone)
            WHERE person_id = (SELECT person_id FROM victims WHERE victim_id = $4)
        `, [first || null, last || null, phone || null, req.params.id]);

        await client.query(`
            UPDATE victims
            SET injury_level = COALESCE($1, injury_level),
                victim_type = COALESCE($2, victim_type)
            WHERE victim_id = $3
        `, [normalizeInjury(injury), normalizeVictimType(type), req.params.id]);

        if (caseId) {
            await client.query('DELETE FROM case_victims WHERE victim_id = $1', [req.params.id]);
            await client.query(`
                INSERT INTO case_victims (case_id, victim_id)
                VALUES ($1, $2)
                ON CONFLICT (case_id, victim_id) DO NOTHING
            `, [caseId, req.params.id]);
        }

        await client.query('COMMIT');
        res.json({ success: true });
    } catch (err) {
        await client.query('ROLLBACK');
        res.status(500).json({ success: false, error: err.message });
    } finally {
        client.release();
    }
});

// DELETE victim
router.delete('/:id', requireRankLevel(3), async (req, res) => {
    try {
        await pool.query('DELETE FROM victims WHERE victim_id = $1', [req.params.id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
