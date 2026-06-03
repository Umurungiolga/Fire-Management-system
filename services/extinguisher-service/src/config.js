require('dotenv').config({ path: require('path').resolve(__dirname, '../../../.env') });

module.exports = {
  serviceName: 'extinguisher-service',
  port: Number(process.env.EXTINGUISHER_SERVICE_PORT) || 4002,
  database: process.env.EXTINGUISHER_DB || 'extinguisherdb',
  corsOrigin: process.env.CORS_ORIGIN,
  notificationUrl: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:4005',
};
