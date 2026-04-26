const jwt = require('jsonwebtoken');
const { pool } = require('../db');

async function authenticateToken(req, res, next) {
    try {
        const authHeader = req.headers.authorization || '';
        const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

        if (!token) {
            return res.status(401).json({ success: false, error: 'Authentication token required' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const result = await pool.query(`
            SELECT
                o.officer_id,
                o.badge_number,
                o.first_name,
                o.last_name,
                o.department_id,
                o.status,
                r.rank_id,
                r.rank_name,
                r.rank_level
            FROM officers o
            JOIN ranks r ON r.rank_id = o.rank_id
            WHERE o.officer_id = $1
        `, [decoded.officer_id]);

        if (!result.rows.length) {
            return res.status(401).json({ success: false, error: 'Officer account not found' });
        }

        const officer = result.rows[0];
        if (officer.status !== 'Active') {
            return res.status(403).json({ success: false, error: `Officer account is ${officer.status}` });
        }

        req.user = officer;
        next();
    } catch (err) {
        console.error('Token authentication error:', err.message);
        return res.status(401).json({ success: false, error: 'Invalid or expired token' });
    }
}

function requireRankLevel(minRankLevel) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ success: false, error: 'Authentication required' });
        }

        if (req.user.rank_level < minRankLevel) {
            return res.status(403).json({
                success: false,
                error: `Rank ${req.user.rank_name} is not authorized for this action`,
            });
        }

        next();
    };
}

module.exports = {
    authenticateToken,
    requireRankLevel,
};
