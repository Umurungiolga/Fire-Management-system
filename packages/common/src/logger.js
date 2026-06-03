const fs = require('fs');
const winston = require('winston');

/**
 * Creates a structured Winston logger for a service.
 * Logs to the console (colourised) and to per-service log files.
 */
function createLogger(serviceName) {
  // Ensure the logs directory exists before Winston opens its file streams.
  try { fs.mkdirSync('logs', { recursive: true }); } catch { /* ignore */ }

  const { combine, timestamp, printf, colorize, errors, json } = winston.format;

  const consoleFormat = combine(
    colorize(),
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    errors({ stack: true }),
    printf(({ level, message, timestamp: ts, stack, ...meta }) => {
      const extra = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
      return `${ts} [${serviceName}] ${level}: ${stack || message}${extra}`;
    })
  );

  return winston.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    defaultMeta: { service: serviceName },
    format: combine(timestamp(), errors({ stack: true }), json()),
    transports: [
      new winston.transports.Console({ format: consoleFormat }),
      new winston.transports.File({ filename: `logs/${serviceName}-error.log`, level: 'error' }),
      new winston.transports.File({ filename: `logs/${serviceName}-combined.log` }),
    ],
    exitOnError: false,
  });
}

module.exports = { createLogger };
