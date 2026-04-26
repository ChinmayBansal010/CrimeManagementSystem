const express = require('express');
const router = express.Router();
const { pool } = require('../db');

// GET all reference data (ranks, crime categories, crime types)
router.get('/all', async (req, res) => {
    try {
        const [ranksRes, categoriesRes, typesRes] = await Promise.all([
            pool.query('SELECT * FROM ranks ORDER BY rank_level ASC'),
            pool.query('SELECT * FROM crime_categories ORDER BY category_name ASC'),
            pool.query('SELECT * FROM crime_types ORDER BY type_name ASC')
        ]);

        res.json({
            success: true,
            data: {
                ranks: ranksRes.rows,
                crime_categories: categoriesRes.rows,
                crime_types: typesRes.rows
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET all ranks
router.get('/ranks', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM ranks ORDER BY rank_level ASC'
        );
        res.json({ success: true, data: result.rows });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET all departments
router.get('/departments', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM departments ORDER BY department_name ASC'
        );
        res.json({ success: true, data: result.rows });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET all crime categories
router.get('/crime-categories', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM crime_categories ORDER BY category_name ASC'
        );
        res.json({ success: true, data: result.rows });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET all crime types
router.get('/crime-types', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM crime_types ORDER BY type_name ASC'
        );
        res.json({ success: true, data: result.rows });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
