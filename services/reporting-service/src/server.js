const express = require('express');
const swaggerUi = require('swagger-ui-express');
const {
  createLogger, applySecurity, apiLimiter, authenticate, asyncHandler, notFoundHandler, errorHandler,
} = require('@twz/common');
const config = require('./config');
const { gather, buildSummary } = require('./aggregator');
const { toCSV, writePDF } = require('./exporters');
const { validateExport } = require('./validators');

const logger = createLogger(config.serviceName);

const openapi = {
  openapi: '3.0.3',
  info: { title: 'TZW Reporting Service', version: '1.0.0', description: 'Real-time reports + PDF/CSV export.' },
  servers: [{ url: 'http://localhost:8080/api' }, { url: 'http://localhost:4004' }],
  components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
  security: [{ bearerAuth: [] }],
  paths: {
    '/reports/summary': { get: { tags: ['Reports'], summary: 'Full dashboard summary (inventory, inspection, compliance, maintenance)', responses: { 200: { description: 'OK' } } } },
    '/reports/export': {
      get: {
        tags: ['Reports'], summary: 'Export report as PDF or CSV',
        parameters: [{ name: 'format', in: 'query', schema: { type: 'string', enum: ['pdf', 'csv'] } }, { name: 'dataset', in: 'query', schema: { type: 'string', enum: ['inventory', 'compliance'] } }],
        responses: { 200: { description: 'File' } },
      },
    },
  },
};

const token = (req) => req.headers.authorization?.split(' ')[1];

async function start() {
  const app = express();
  applySecurity(app, { logger, corsOrigin: config.corsOrigin });
  app.use(express.json());
  app.use(apiLimiter());

  app.get('/health', (req, res) => res.json({ status: 'ok', service: config.serviceName }));
  app.get('/openapi.json', (req, res) => res.json(openapi));
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi));

  app.use('/reports', authenticate);

  app.get('/reports/summary', asyncHandler(async (req, res) => {
    const summary = buildSummary(await gather(token(req)));
    res.json({ success: true, data: summary, generatedAt: new Date().toISOString() });
  }));

  app.get('/reports/export', validateExport, asyncHandler(async (req, res) => {
    const { format, dataset } = req.query;
    const summary = buildSummary(await gather(token(req)));

    if (format === 'csv') {
      let rows;
      if (dataset === 'compliance') {
        rows = [...summary.compliance.expired.map((e) => ({ ...e, complianceFlag: 'EXPIRED' })),
                ...summary.compliance.upcoming.map((e) => ({ ...e, complianceFlag: 'EXPIRING_SOON' }))];
      } else {
        rows = [
          { metric: 'Total', value: summary.inventory.total },
          { metric: 'Active', value: summary.inventory.active },
          { metric: 'Maintenance', value: summary.inventory.maintenance },
          { metric: 'Expired', value: summary.inventory.expired },
          { metric: 'Pending Inspections', value: summary.inspections.pending },
          { metric: 'Overdue Inspections', value: summary.inspections.overdue },
          { metric: 'Compliance Rate %', value: summary.compliance.complianceRate },
        ];
      }
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="twz-${dataset}-report.csv"`);
      return res.send(toCSV(rows));
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="twz-${dataset}-report.pdf"`);
    return writePDF(res, summary);
  }));

  app.use(notFoundHandler);
  app.use(errorHandler(logger));
  app.listen(config.port, () => logger.info(`${config.serviceName} listening on :${config.port} (docs at /docs)`));
}

start();
process.on('unhandledRejection', (r) => logger.error('Unhandled rejection', { reason: String(r) }));
