const { createLogger } = require('@twz/common');
const config = require('./config');

const logger = createLogger(config.serviceName);

module.exports = { logger };
