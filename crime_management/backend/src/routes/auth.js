const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../db');

// LOGIN - Authenticate officer with badge number and password
router.post('/login', async (req, res) => {
    try {
        const { badge_number, password } = req.body;
        const normalizedBadge = String(badge_number || '').trim().toUpperCase();

        if (!normalizedBadge || !password) {
            return res.status(400).json({ 
                success: false, 
                error: 'Badge number and password required' 
            });
        }

        // Find officer by badge number
        const result = await pool.query(
            'SELECT officer_id, badge_number, first_name, last_name, password_hash, rank_id, department_id, status FROM officers WHERE badge_number = $1',
            [normalizedBadge]
        );

        if (!result.rows.length) {
            return res.status(401).json({ 
                success: false, 
                error: 'Invalid badge number or password' 
            });
        }

        const officer = result.rows[0];

        // Check if officer is active
        if (officer.status !== 'Active') {
            return res.status(403).json({ 
                success: false, 
                error: `Officer account is ${officer.status}` 
            });
        }

        if (!officer.password_hash) {
            return res.status(401).json({
                success: false,
                error: 'Password not set for this officer account'
            });
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, officer.password_hash);

        if (!isPasswordValid) {
            return res.status(401).json({ 
                success: false, 
                error: 'Invalid badge number or password' 
            });
        }

        // Update last login timestamp
        await pool.query(
            'UPDATE officers SET last_login = CURRENT_TIMESTAMP WHERE officer_id = $1',
            [officer.officer_id]
        );

        // Generate JWT token
        const token = jwt.sign(
            { 
                officer_id: officer.officer_id, 
                badge_number: officer.badge_number,
                name: `${officer.first_name} ${officer.last_name}`,
                rank_id: officer.rank_id,
                department_id: officer.department_id
            },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        // Get full officer details with rank and department info
        const fullDetails = await pool.query(`
            SELECT 
                o.officer_id,
                o.badge_number,
                o.first_name,
                o.last_name,
                o.email,
                o.phone,
                o.department_id,
                r.rank_name,
                r.rank_level,
                d.department_name
            FROM officers o
            JOIN ranks r ON o.rank_id = r.rank_id
            JOIN departments d ON o.department_id = d.department_id
            WHERE o.officer_id = $1
        `, [officer.officer_id]);

        res.json({ 
            success: true, 
            token,
            officer: fullDetails.rows[0],
            message: `Login successful. Welcome ${officer.first_name}!`
        });

    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ success: false, error: err.message });
    }
});

// SETUP PASSWORD - Initial password setup for officer (admin only)
router.post('/setup-password', async (req, res) => {
    try {
        const { badge_number, password } = req.body;
        const normalizedBadge = String(badge_number || '').trim().toUpperCase();

        if (!normalizedBadge || !password) {
            return res.status(400).json({ 
                success: false, 
                error: 'Badge number and password required' 
            });
        }

        if (password.length < 6) {
            return res.status(400).json({ 
                success: false, 
                error: 'Password must be at least 6 characters' 
            });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Update officer password
        const result = await pool.query(
            'UPDATE officers SET password_hash = $1 WHERE badge_number = $2 RETURNING officer_id, badge_number, first_name',
            [passwordHash, normalizedBadge]
        );

        if (!result.rows.length) {
            return res.status(404).json({ 
                success: false, 
                error: 'Officer not found' 
            });
        }

        res.json({ 
            success: true, 
            message: `Password set for ${result.rows[0].first_name}`,
            officer_id: result.rows[0].officer_id
        });

    } catch (err) {
        console.error('Setup password error:', err);
        res.status(500).json({ success: false, error: err.message });
    }
});

// CHANGE PASSWORD - Authenticated officer changing their password
router.post('/change-password', async (req, res) => {
    try {
        const { officer_id, old_password, new_password } = req.body;

        if (!officer_id || !old_password || !new_password) {
            return res.status(400).json({ 
                success: false, 
                error: 'All fields required' 
            });
        }

        if (new_password.length < 6) {
            return res.status(400).json({ 
                success: false, 
                error: 'New password must be at least 6 characters' 
            });
        }

        // Get officer
        const result = await pool.query(
            'SELECT password_hash FROM officers WHERE officer_id = $1',
            [officer_id]
        );

        if (!result.rows.length) {
            return res.status(404).json({ 
                success: false, 
                error: 'Officer not found' 
            });
        }

        // Verify old password
        const isOldPasswordValid = await bcrypt.compare(old_password, result.rows[0].password_hash);

        if (!isOldPasswordValid) {
            return res.status(401).json({ 
                success: false, 
                error: 'Old password is incorrect' 
            });
        }

        // Hash new password
        const salt = await bcrypt.genSalt(10);
        const newPasswordHash = await bcrypt.hash(new_password, salt);

        // Update password
        await pool.query(
            'UPDATE officers SET password_hash = $1 WHERE officer_id = $2',
            [newPasswordHash, officer_id]
        );

        res.json({ 
            success: true, 
            message: 'Password changed successfully' 
        });

    } catch (err) {
        console.error('Change password error:', err);
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
