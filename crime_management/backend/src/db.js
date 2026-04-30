const { Pool } = require('pg');
require('dotenv').config();

const poolConfig = {
    max: 20,
    idleTimeoutMillis: 30000,
};

if (process.env.DATABASE_URL) {
    poolConfig.connectionString = process.env.DATABASE_URL;
} else {
    poolConfig.host = process.env.DB_HOST;
    poolConfig.port = process.env.DB_PORT;
    poolConfig.database = process.env.DB_NAME;
    poolConfig.user = process.env.DB_USER;
    poolConfig.password = process.env.DB_PASSWORD;
}

if (process.env.DB_SSL === 'true') {
    poolConfig.ssl = { rejectUnauthorized: false };
}

const pool = new Pool(poolConfig);

pool.on('error', (err) => {
    console.error('PostgreSQL pool error:', err);
    process.exit(-1);
});

module.exports = { pool };
