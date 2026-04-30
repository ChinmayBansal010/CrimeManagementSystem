require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { authenticateToken } = require('./middleware/auth');

const app = express();
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

// Middleware
app.use(helmet());
app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error('Origin not allowed by CORS'));
    },
    credentials: true,
}));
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
    console.log(`  Port: ${PORT}`);
    console.log(`  Health: /health`);
    console.log(`  Allowed origins: ${allowedOrigins.join(', ')}\n`);
});
