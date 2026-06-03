const { createApp } = require('./app');
const { migrate } = require('./db/migrate');
const { logger } = require('./logger');
const config = require('./config');

async function start() {
  try {
    await migrate(); // ensure schema exists on boot
  } catch (err) {
    logger.error('Could not run migrations on startup', { stack: err.stack });
  }
  const app = createApp();
  app.listen(config.port, () => {
    logger.info(`${config.serviceName} listening on :${config.port} (docs at /docs)`);
  });
}

start();

process.on('unhandledRejection', (reason) => logger.error('Unhandled rejection', { reason: String(reason) }));
process.on('uncaughtException', (err) => logger.error('Uncaught exception', { stack: err.stack }));
