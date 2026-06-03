require('dotenv').config({ path: require('path').resolve(__dirname, '../../../.env') });

module.exports = {
  serviceName: 'inspection-service',
  port: Number(process.env.INSPECTION_SERVICE_PORT) || 4003,
  database: process.env.INSPECTION_DB || 'inspectiondb',
  corsOrigin: process.env.CORS_ORIGIN,
  extinguisherUrl: process.env.EXTINGUISHER_SERVICE_URL || 'http://localhost:4002',
  notificationUrl: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:4005',
};
