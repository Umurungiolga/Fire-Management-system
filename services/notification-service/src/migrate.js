require('dotenv').config({ path: require('path').resolve(__dirname, '../../../.env') });
const { createLogger, createPool } = require('@twz/common');
const logger = createLogger('notification-service');
const pool = createPool({ database: process.env.NOTIFICATION_DB || 'notificationdb', logger });

const SCHEMA = `
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id UUID,
  type VARCHAR(40) NOT NULL DEFAULT 'general',
  title VARCHAR(160) NOT NULL,
  message TEXT NOT NULL,
  related_entity VARCHAR(80),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_notif_recipient ON notifications (recipient_id);
CREATE INDEX IF NOT EXISTS idx_notif_read ON notifications (is_read);`;

pool.query(SCHEMA)
  .then(() => { logger.info('Migration applied (notificationdb)'); return pool.end(); })
  .then(() => process.exit(0))
  .catch((e) => { logger.error('Migration failed', { stack: e.stack }); process.exit(1); });
