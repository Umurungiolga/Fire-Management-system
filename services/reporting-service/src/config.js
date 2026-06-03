require('dotenv').config({ path: require('path').resolve(__dirname, '../../../.env') });
module.exports = {
  serviceName: 'reporting-service',
  port: Number(process.env.REPORTING_SERVICE_PORT) || 4004,
  corsOrigin: process.env.CORS_ORIGIN,
  extinguisherUrl: process.env.EXTINGUISHER_SERVICE_URL || 'http://localhost:4002',
  inspectionUrl: process.env.INSPECTION_SERVICE_URL || 'http://localhost:4003',
};
