const { Pool } = require('pg');

/**
 * Creates a pg connection pool for a single service's database.
 * Each microservice owns its own database (database-per-service pattern).
 */
function createPool({ database, logger }) {
  const pool = new Pool({
    host: process.env.POSTGRES_HOST || 'localhost',
    port: Number(process.env.POSTGRES_PORT) || 5432,
    user: process.env.POSTGRES_USER || 'twz',
    password: process.env.POSTGRES_PASSWORD || 'twz_password',
    database,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  });

  pool.on('error', (err) => {
    if (logger) logger.error('Unexpected idle client error', { stack: err.stack });
  });

  return pool;
}

module.exports = { createPool };
