const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const { requireRankLevel } = require('../middleware/auth');
const { splitFullName, getCaseId, syncSerialSequence } = require('../utils/route-helpers');

// GET all witnesses with full details
router.get('/', async (req, res) => {
    try {
        const { case_id, is_anonymous } = req.query;
        let query = `
            SELECT 
                w.witness_id,
                p.person_id,
                p.first_name,
                p.last_name,
                p.date_of_birth,
                p.gender,
                p.nationality,
                p.id_number,
                p.phone,
                p.email,
                w.is_anonymous,
                w.protection_needed,
                w.credibility_rating
            FROM witnesses w
            JOIN persons p ON w.person_id = p.person_id
            WHERE 1=1
        `;
        let params = [];

        if (case_id) {
            query += ` AND w.witness_id IN (SELECT witness_id FROM case_witnesses WHERE case_id = $1)`;
            params.push(case_id);
        }

        if (is_anonymous !== undefined) {
            query += ` AND w.is_anonymous = $${params.length + 1}`;
            params.push(is_anonymous === 'true');
        }

        query += ' ORDER BY w.witness_id DESC';
        const result = await pool.query(query, params);
        res.json({ success: true, data: result.rows });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET single witness with full details
router.get('/:id', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                w.witness_id,
                p.person_id,
                p.first_name,
                p.last_name,
                p.date_of_birth,
                p.gender,
                p.nationality,
                p.id_number,
                p.phone,
                p.email,
                w.is_anonymous,
                w.protection_needed,
                w.credibility_rating
            FROM witnesses w
            JOIN persons p ON w.person_id = p.person_id
            WHERE w.witness_id = $1
        `, [req.params.id]);

        if (!result.rows.length)
            return res.status(404).json({ success: false, error: 'Witness not found' });
        res.json({ success: true, data: result.rows[0] });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// CREATE witness
router.post('/', requireRankLevel(3), async (req, res) => {
    const client = await pool.connect();
    try {
        const { name, caseNum, statement, date, credibility, anonymous } = req.body;
        const caseId = await getCaseId(caseNum);
        const { first, last } = splitFullName(name || 'Anonymous Witness');

        if (!caseId) {
            return res.status(400).json({ success: false, error: 'Valid case number is required' });
        }

        await client.query('BEGIN');
        await syncSerialSequence(client, 'persons', 'person_id');

        const personResult = await client.query(`
            INSERT INTO persons (first_name, last_name)
            VALUES ($1, $2)
            RETURNING person_id
        `, [first, last]);

        const witnessResult = await client.query(`
            INSERT INTO witnesses (person_id, is_anonymous, protection_needed, credibility_rating)
            VALUES ($1, $2, $3, $4)
            RETURNING witness_id
        `, [personResult.rows[0].person_id, Boolean(anonymous), Boolean(anonymous), credibility || 5]);

        await client.query(`
            INSERT INTO case_witnesses (case_id, witness_id, statement, statement_date)
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (case_id, witness_id) DO NOTHING
        `, [caseId, witnessResult.rows[0].witness_id, statement || null, date || null]);

        await client.query('COMMIT');
        res.status(201).json({ success: true, id: witnessResult.rows[0].witness_id });
    } catch (err) {
        await client.query('ROLLBACK');
        res.status(500).json({ success: false, error: err.message });
    } finally {
        client.release();
    }
});

// UPDATE witness
router.put('/:id', requireRankLevel(3), async (req, res) => {
    const client = await pool.connect();
    try {
        const { name, caseNum, statement, date, credibility, anonymous } = req.body;
        const { first, last } = splitFullName(name || '');
        const caseId = caseNum ? await getCaseId(caseNum) : null;

        await client.query('BEGIN');
        await client.query(`
            UPDATE persons
            SET first_name = COALESCE($1, first_name),
                last_name = COALESCE($2, last_name)
            WHERE person_id = (SELECT person_id FROM witnesses WHERE witness_id = $3)
        `, [first || null, last || null, req.params.id]);

        await client.query(`
            UPDATE witnesses
            SET is_anonymous = COALESCE($1, is_anonymous),
                protection_needed = COALESCE($1, protection_needed),
                credibility_rating = COALESCE($2, credibility_rating)
            WHERE witness_id = $3
        `, [anonymous, credibility || null, req.params.id]);

        if (caseId) {
            await client.query('DELETE FROM case_witnesses WHERE witness_id = $1', [req.params.id]);
            await client.query(`
                INSERT INTO case_witnesses (case_id, witness_id, statement, statement_date)
                VALUES ($1, $2, $3, $4)
                ON CONFLICT (case_id, witness_id) DO UPDATE
                SET statement = EXCLUDED.statement,
                    statement_date = EXCLUDED.statement_date
            `, [caseId, req.params.id, statement || null, date || null]);
        } else if (statement || date) {
            await client.query(`
                UPDATE case_witnesses
                SET statement = COALESCE($1, statement),
                    statement_date = COALESCE($2, statement_date)
                WHERE witness_id = $3
            `, [statement || null, date || null, req.params.id]);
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

// DELETE witness
router.delete('/:id', requireRankLevel(3), async (req, res) => {
    try {
        await pool.query('DELETE FROM witnesses WHERE witness_id = $1', [req.params.id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
