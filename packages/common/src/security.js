const helmet = require('helmet');
const cors = require('cors');
const hpp = require('hpp');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');

/**
 * Applies a common, sensible web-security baseline to an Express app:
 *  - helmet         : secure HTTP headers (XSS, clickjacking, MIME-sniffing...)
 *  - cors           : restrict cross-origin requests to the configured origin
 *  - hpp            : prevent HTTP Parameter Pollution
 *  - rate limiting  : mitigate brute-force / DoS
 *  - morgan->winston: structured HTTP request logging
 */
function applySecurity(app, { logger, corsOrigin } = {}) {
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(helmet());

  const origins = (corsOrigin || process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim());
  app.use(
    cors({
      origin(origin, cb) {
        // allow same-origin / curl (no origin) and whitelisted origins
        if (!origin || origins.includes(origin) || origins.includes('*')) return cb(null, true);
        return cb(new Error(`CORS: origin ${origin} not allowed`));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(hpp());

  if (logger) {
    app.use(
      morgan('combined', {
        stream: { write: (msg) => logger.http?.(msg.trim()) || logger.info(msg.trim()) },
      })
    );
  }
}

/** A stricter rate limiter for sensitive endpoints (login, register, password reset). */
function authLimiter() {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, error: { message: 'Too many attempts, please try again later.' } },
  });
}

/** A general API rate limiter. */
function apiLimiter() {
  return rateLimit({
    windowMs: 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, error: { message: 'Too many requests, slow down.' } },
  });
}

module.exports = { applySecurity, authLimiter, apiLimiter };
