require('dotenv').config({ path: require('path').resolve(__dirname, '../../../.env') });
const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const swaggerUi = require('swagger-ui-express');
const { createLogger, applySecurity, apiLimiter, notFoundHandler, errorHandler } = require('@twz/common');

const logger = createLogger('api-gateway');
const port = Number(process.env.GATEWAY_PORT) || 8080;

const targets = {
  user: process.env.USER_SERVICE_URL || 'http://localhost:4001',
  extinguisher: process.env.EXTINGUISHER_SERVICE_URL || 'http://localhost:4002',
  inspection: process.env.INSPECTION_SERVICE_URL || 'http://localhost:4003',
  reporting: process.env.REPORTING_SERVICE_URL || 'http://localhost:4004',
  notification: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:4005',
};

// Map each /api/<resource> prefix to the owning microservice.
// We strip the leading /api so services receive their own native paths.
const routes = [
  { prefix: '/api/auth', target: targets.user },
  { prefix: '/api/users', target: targets.user },
  { prefix: '/api/extinguishers', target: targets.extinguisher },
  { prefix: '/api/inspections', target: targets.inspection },
  { prefix: '/api/maintenance', target: targets.inspection },
  { prefix: '/api/reports', target: targets.reporting },
  { prefix: '/api/notifications', target: targets.notification },
];

const docs = [
  { slug: 'user', target: targets.user, name: 'User & Auth Service' },
  { slug: 'extinguisher', target: targets.extinguisher, name: 'Extinguisher Service' },
  { slug: 'inspection', target: targets.inspection, name: 'Inspection & Maintenance Service' },
  { slug: 'reporting', target: targets.reporting, name: 'Reporting Service' },
  { slug: 'notification', target: targets.notification, name: 'Notification Service' },
];

const app = express();
applySecurity(app, { logger, corsOrigin: process.env.CORS_ORIGIN });
app.use(apiLimiter());

app.get('/health', async (req, res) => {
  res.json({ status: 'ok', service: 'api-gateway', routes: routes.map((r) => r.prefix) });
});

// Aggregated Swagger UI — lets you switch between every service's spec.
for (const { slug, target } of docs) {
  app.use(
    `/docs/openapi/${slug}`,
    createProxyMiddleware({
      target,
      changeOrigin: true,
      pathRewrite: () => '/openapi.json',
      on: {
        error(err, req, res) {
          logger.error(`OpenAPI proxy error for ${slug}: ${err.message}`);
          if (!res.headersSent) res.status(502).json({ success: false, error: { message: 'OpenAPI spec unavailable' } });
        },
      },
    })
  );
}

app.use(
  '/docs',
  swaggerUi.serve,
  swaggerUi.setup(null, {
    explorer: true,
    swaggerOptions: {
      urls: docs.map(({ slug, name }) => ({ url: `/docs/openapi/${slug}`, name })),
    },
  })
);

// Proxies (no body parsing on the gateway — stream straight through).
for (const { prefix, target } of routes) {
  app.use(
    prefix,
    createProxyMiddleware({
      target,
      changeOrigin: true,
      // Use originalUrl so rewriting is independent of Express mount-path stripping.
      // /api/auth/login -> /auth/login
      pathRewrite: (path, req) => req.originalUrl.replace('/api', ''),
      on: {
        error(err, req, res) {
          logger.error(`Proxy error for ${prefix}: ${err.message}`);
          if (!res.headersSent) res.status(502).json({ success: false, error: { message: 'Upstream service unavailable' } });
        },
      },
    })
  );
}

app.use(notFoundHandler);
app.use(errorHandler(logger));
app.listen(port, () => logger.info(`api-gateway listening on :${port} (aggregated docs at /docs)`));
