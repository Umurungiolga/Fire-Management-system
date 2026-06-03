const fs = require('fs');
const path = require('path');
const { pool } = require('./pool');
const { logger } = require('../logger');

async function migrate() {
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await pool.query(sql);
  logger.info('Migration applied (extinguisherdb)');
}

module.exports = { migrate };

if (require.main === module) {
  migrate().then(() => pool.end()).then(() => process.exit(0)).catch((err) => {
    logger.error('Migration failed', { stack: err.stack });
    process.exit(1);
  });
}
