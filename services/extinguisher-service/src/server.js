const { createApp } = require('./app');
const { migrate } = require('./db/migrate');
const { logger } = require('./logger');
const config = require('./config');

async function start() {
  try { await migrate(); } catch (err) { logger.error('Migration failed on startup', { stack: err.stack }); }
  createApp().listen(config.port, () => logger.info(`${config.serviceName} listening on :${config.port} (docs at /docs)`));
}
start();
process.on('unhandledRejection', (r) => logger.error('Unhandled rejection', { reason: String(r) }));
