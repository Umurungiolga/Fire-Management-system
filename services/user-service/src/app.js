const express = require('express');
const cookieParser = require('cookie-parser');
const swaggerUi = require('swagger-ui-express');
const { applySecurity, apiLimiter, notFoundHandler, errorHandler } = require('@twz/common');
const { logger } = require('./logger');
const config = require('./config');
const { router } = require('./routes');
const { openapi } = require('./openapi');

function createApp() {
  const app = express();

  applySecurity(app, { logger, corsOrigin: config.corsOrigin });
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(apiLimiter());

  app.get('/health', (req, res) => res.json({ status: 'ok', service: config.serviceName }));
  app.get('/openapi.json', (req, res) => res.json(openapi));
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi));

  app.use('/', router);

  app.use(notFoundHandler);
  app.use(errorHandler(logger));
  return app;
}

module.exports = { createApp };
