const { createPool } = require('@twz/common');
const { logger } = require('../logger');
const config = require('../config');

const pool = createPool({ database: config.database, logger });

module.exports = {
  pool,
  query: (text, params) => pool.query(text, params),
};
