require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { authenticateToken } = require('./middleware/auth');

const app = express();

// Middleware
app.use(helmet());
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(morgan('dev'));
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/reference', authenticateToken, require('./routes/reference'));
app.use('/api/cases', authenticateToken, require('./routes/cases'));
app.use('/api/officers', authenticateToken, require('./routes/officers'));
app.use('/api/suspects', authenticateToken, require('./routes/suspects'));
app.use('/api/evidence', authenticateToken, require('./routes/evidence'));
app.use('/api/arrests', authenticateToken, require('./routes/arrests'));
app.use('/api/victims', authenticateToken, require('./routes/victims'));
app.use('/api/witnesses', authenticateToken, require('./routes/witnesses'));

// Dashboard analytics
app.get('/api/dashboard', authenticateToken, async (req, res) => {
    const { pool } = require('./db');
    try {
        const [s, c, o] = await Promise.all([
            pool.query('SELECT * FROM vw_cases_by_status'),
            pool.query('SELECT * FROM vw_crime_frequency'),
            pool.query('SELECT * FROM vw_officer_caseload'),
        ]);
        res.json({
            success: true, data: {
                by_status: s.rows, crime_freq: c.rows, caseload: o.rows
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Health check
app.get('/health', (_, res) => res.json({ status: 'ok', system: 'MR Police CMS' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`\n  Manav Rachna Police CMS API`);
    console.log(`  Running on: http://localhost:${PORT}`);
    console.log(`  Health: http://localhost:${PORT}/health\n`);
});
