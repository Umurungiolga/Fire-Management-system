const fs = require('fs');
const path = require('path');
const { pool } = require('./pool');
const { logger } = require('../logger');

async function migrate() {
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await pool.query(sql);
  logger.info('Migration applied (inspectiondb)');
}
module.exports = { migrate };
if (require.main === module) {
  migrate().then(() => pool.end()).then(() => process.exit(0)).catch((e) => { logger.error('Migration failed', { stack: e.stack }); process.exit(1); });
}
