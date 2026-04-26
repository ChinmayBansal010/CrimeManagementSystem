const { pool } = require('../db');

async function syncSerialSequence(dbClientOrPool, tableName, columnName) {
    const db = columnName ? dbClientOrPool : pool;
    const resolvedTableName = columnName ? tableName : dbClientOrPool;
    const resolvedColumnName = columnName || tableName;

    await db.query(`
        SELECT setval(
            pg_get_serial_sequence($1, $2),
            COALESCE((SELECT MAX(${resolvedColumnName}) FROM ${resolvedTableName}), 1),
            (SELECT MAX(${resolvedColumnName}) IS NOT NULL FROM ${resolvedTableName})
        )
    `, [resolvedTableName, resolvedColumnName]);
}

function splitFullName(fullName = '') {
    const parts = String(fullName).trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return { first: '', last: '' };
    if (parts.length === 1) return { first: parts[0], last: 'Unknown' };
    return { first: parts[0], last: parts.slice(1).join(' ') };
}

async function getRankId(rankInput) {
    if (!rankInput) return null;
    if (/^\d+$/.test(String(rankInput))) return Number(rankInput);

    const result = await pool.query(
        'SELECT rank_id FROM ranks WHERE LOWER(rank_name) = LOWER($1)',
        [rankInput]
    );
    return result.rows[0]?.rank_id ?? null;
}

async function getCrimeTypeId(typeInput) {
    if (!typeInput) return null;
    if (/^\d+$/.test(String(typeInput))) return Number(typeInput);

    const aliases = {
        cybercrime: 'Cyber Fraud',
        'cyber crime': 'Cyber Fraud',
        'cybercrime fraud': 'Cyber Fraud',
        'cyber fraud': 'Cyber Fraud',
        fraud: 'Bank Fraud',
        'financial fraud': 'Bank Fraud',
        narcotics: 'Drug Trafficking',
        extortion: 'Robbery',
        kidnapping: 'Assault',
        'property dispute': 'Theft',
        'traffic offence': 'Theft',
        'sexual offence': 'Assault',
        other: 'Theft',
    };

    const rawValue = String(typeInput).trim();
    const normalized = aliases[rawValue.toLowerCase()] || rawValue;
    const compact = normalized.toLowerCase().replace(/[^a-z0-9]+/g, '');

    const result = await pool.query(`
        SELECT crime_type_id
        FROM crime_types
        WHERE LOWER(type_name) = LOWER($1)
           OR LOWER(REPLACE(type_name, ' ', '')) = $2
           OR LOWER(type_name) LIKE LOWER($3)
        ORDER BY
            CASE
                WHEN LOWER(type_name) = LOWER($1) THEN 0
                WHEN LOWER(REPLACE(type_name, ' ', '')) = $2 THEN 1
                ELSE 2
            END,
            crime_type_id
        LIMIT 1
    `, [normalized, compact, `%${normalized}%`]);

    return result.rows[0]?.crime_type_id ?? null;
}

async function getOfficerId(officerInput) {
    if (!officerInput) return null;
    if (/^\d+$/.test(String(officerInput))) return Number(officerInput);

    const value = String(officerInput).trim();
    const result = await pool.query(`
        SELECT officer_id
        FROM officers
        WHERE badge_number = $1
           OR LOWER(first_name || ' ' || last_name) = LOWER($1)
        LIMIT 1
    `, [value]);

    return result.rows[0]?.officer_id ?? null;
}

async function getCaseId(caseInput) {
    if (!caseInput) return null;
    if (/^\d+$/.test(String(caseInput))) return Number(caseInput);

    const result = await pool.query(
        'SELECT case_id FROM cases WHERE case_number = $1',
        [String(caseInput).trim()]
    );
    return result.rows[0]?.case_id ?? null;
}

async function ensureLocationId(streetAddress, departmentId) {
    if (!streetAddress) return null;

    const existing = await pool.query(
        'SELECT location_id FROM locations WHERE LOWER(street_address) = LOWER($1) LIMIT 1',
        [streetAddress]
    );
    if (existing.rows.length) return existing.rows[0].location_id;

    const cityResult = await pool.query(`
        SELECT l.city_id
        FROM departments d
        LEFT JOIN locations l ON l.location_id = d.location_id
        WHERE d.department_id = $1
    `, [departmentId]);

    const cityId = cityResult.rows[0]?.city_id;
    if (!cityId) return null;

    await syncSerialSequence('locations', 'location_id');

    try {
        const created = await pool.query(
            'INSERT INTO locations (street_address, city_id) VALUES ($1, $2) RETURNING location_id',
            [streetAddress, cityId]
        );
        return created.rows[0].location_id;
    } catch (error) {
        if (error.constraint !== 'locations_pkey') {
            throw error;
        }

        await syncSerialSequence('locations', 'location_id');

        const created = await pool.query(
            'INSERT INTO locations (street_address, city_id) VALUES ($1, $2) RETURNING location_id',
            [streetAddress, cityId]
        );
        return created.rows[0].location_id;
    }
}

async function getDepartmentLocationId(departmentId) {
    const result = await pool.query(
        'SELECT location_id FROM departments WHERE department_id = $1',
        [departmentId]
    );
    return result.rows[0]?.location_id ?? null;
}

module.exports = {
    splitFullName,
    getRankId,
    getCrimeTypeId,
    getOfficerId,
    getCaseId,
    ensureLocationId,
    getDepartmentLocationId,
    syncSerialSequence,
};
