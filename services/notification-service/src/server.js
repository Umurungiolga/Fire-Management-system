require('dotenv').config({ path: require('path').resolve(__dirname, '../../../.env') });
const express = require('express');
const Joi = require('joi');
const swaggerUi = require('swagger-ui-express');
const {
  createLogger, createPool, applySecurity, apiLimiter, authenticate,
  validate, getPaging, paginate, paginationSchema, asyncHandler, notFoundHandler, errorHandler,
} = require('@twz/common');

const serviceName = 'notification-service';
const port = Number(process.env.NOTIFICATION_SERVICE_PORT) || 4005;
const logger = createLogger(serviceName);
const pool = createPool({ database: process.env.NOTIFICATION_DB || 'notificationdb', logger });

const SCHEMA = `
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE TABLE IF NOT EXISTS notifications (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id  UUID,
  type          VARCHAR(40) NOT NULL DEFAULT 'general',
  title         VARCHAR(160) NOT NULL,
  message       TEXT NOT NULL,
  related_entity VARCHAR(80),
  is_read       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_notif_recipient ON notifications (recipient_id);
CREATE INDEX IF NOT EXISTS idx_notif_read ON notifications (is_read);
`;

function mapRow(r) {
  return { id: r.id, recipientId: r.recipient_id, type: r.type, title: r.title, message: r.message, relatedEntity: r.related_entity, isRead: r.is_read, createdAt: r.created_at };
}

const createSchema = { body: Joi.object({
  recipientId: Joi.string().uuid().allow(null).optional(),
  type: Joi.string().max(40).default('general'),
  title: Joi.string().max(160).required(),
  message: Joi.string().max(2000).required(),
  relatedEntity: Joi.string().max(80).allow(null, '').optional(),
}) };
const listSchema = { query: paginationSchema(['created_at'], 'created_at').keys({ unread: Joi.boolean() }) };

const openapi = {
  openapi: '3.0.3',
  info: { title: 'TZW Notification Service', version: '1.0.0', description: 'In-app notifications.' },
  servers: [{ url: 'http://localhost:8080/api' }, { url: 'http://localhost:4005' }],
  components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
  security: [{ bearerAuth: [] }],
  paths: {
    '/notifications': {
      get: { tags: ['Notifications'], summary: 'List my notifications (paginated)', responses: { 200: { description: 'OK' } } },
      post: { tags: ['Notifications'], summary: 'Create a notification (service/admin)', responses: { 201: { description: 'Created' } } },
    },
    '/notifications/{id}/read': { put: { tags: ['Notifications'], summary: 'Mark as read', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'OK' } } } },
  },
};

async function start() {
  await pool.query(SCHEMA).catch((e) => logger.error('Migration failed', { stack: e.stack }));

  const app = express();
  applySecurity(app, { logger, corsOrigin: process.env.CORS_ORIGIN });
  app.use(express.json({ limit: '100kb' }));
  app.use(apiLimiter());

  app.get('/health', (req, res) => res.json({ status: 'ok', service: serviceName }));
  app.get('/openapi.json', (req, res) => res.json(openapi));
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi));

  // Create — used by other services (JWT forwarded) and admins.
  app.post('/notifications', authenticate, validate(createSchema), asyncHandler(async (req, res) => {
    const { recipientId, type, title, message, relatedEntity } = req.body;
    const { rows } = await pool.query(
      `INSERT INTO notifications (recipient_id, type, title, message, related_entity)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [recipientId || null, type, title, message, relatedEntity || null]
    );
    logger.info(`Notification created: ${title}`);
    res.status(201).json({ success: true, data: mapRow(rows[0]) });
  }));

  // List — my notifications + broadcast (recipient_id IS NULL).
  app.get('/notifications', authenticate, validate(listSchema), asyncHandler(async (req, res) => {
    const { page, limit, offset } = getPaging(req.query);
    const params = [req.user.id];
    let where = '(recipient_id = $1 OR recipient_id IS NULL)';
    if (req.query.unread) where += ' AND is_read = FALSE';
    const total = await pool.query(`SELECT COUNT(*)::int total FROM notifications WHERE ${where}`, params);
    params.push(limit, offset);
    const { rows } = await pool.query(
      `SELECT * FROM notifications WHERE ${where} ORDER BY created_at DESC LIMIT $2 OFFSET $3`, params);
    res.json(paginate(rows.map(mapRow), total.rows[0].total, { page, limit }));
  }));

  app.put('/notifications/:id/read', authenticate, asyncHandler(async (req, res) => {
    await pool.query('UPDATE notifications SET is_read = TRUE WHERE id = $1 AND (recipient_id = $2 OR recipient_id IS NULL)', [req.params.id, req.user.id]);
    res.json({ success: true, message: 'Marked as read' });
  }));

  app.use(notFoundHandler);
  app.use(errorHandler(logger));
  app.listen(port, () => logger.info(`${serviceName} listening on :${port} (docs at /docs)`));
}

start();
process.on('unhandledRejection', (r) => logger.error('Unhandled rejection', { reason: String(r) }));
