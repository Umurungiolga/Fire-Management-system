require('dotenv').config({ path: require('path').resolve(__dirname, '../../../.env') });

module.exports = {
  serviceName: 'user-service',
  port: Number(process.env.USER_SERVICE_PORT) || 4001,
  database: process.env.USER_DB || 'userdb',
  corsOrigin: process.env.CORS_ORIGIN,
  notificationUrl: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:4005',
  bcryptRounds: 10,
};
