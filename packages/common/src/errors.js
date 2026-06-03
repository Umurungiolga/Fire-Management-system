/**
 * Application error with an attached HTTP status code.
 * Throw these from controllers/services for predictable error responses.
 */
class AppError extends Error {
  constructor(message, statusCode = 500, details = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

const badRequest = (msg, details) => new AppError(msg, 400, details);
const unauthorized = (msg = 'Authentication required') => new AppError(msg, 401);
const forbidden = (msg = 'You do not have permission to perform this action') => new AppError(msg, 403);
const notFound = (msg = 'Resource not found') => new AppError(msg, 404);
const conflict = (msg) => new AppError(msg, 409);

/** Wraps async route handlers so thrown/rejected errors reach the error middleware. */
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/** 404 handler for unmatched routes. */
function notFoundHandler(req, res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

/**
 * Centralised error-handling middleware. Returns a consistent JSON envelope and
 * never leaks stack traces in production.
 */
function errorHandler(logger) {
  // eslint-disable-next-line no-unused-vars
  return (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';
    let details = err.details;

    // Postgres unique-violation -> 409
    if (err.code === '23505') {
      statusCode = 409;
      message = 'A record with these unique values already exists';
      details = err.detail;
    }
    // Postgres foreign-key / not-null / check violations -> 400
    if (['23503', '23502', '23514', '22P02'].includes(err.code)) {
      statusCode = 400;
      message = 'Invalid data for one or more fields';
      details = err.detail || err.message;
    }

    if (statusCode >= 500) {
      logger.error(`${req.method} ${req.originalUrl} -> ${statusCode}`, { stack: err.stack });
    } else {
      logger.warn(`${req.method} ${req.originalUrl} -> ${statusCode}: ${message}`);
    }

    res.status(statusCode).json({
      success: false,
      error: { message, ...(details ? { details } : {}) },
      ...(process.env.NODE_ENV !== 'production' && statusCode >= 500 ? { stack: err.stack } : {}),
    });
  };
}

module.exports = {
  AppError,
  badRequest,
  unauthorized,
  forbidden,
  notFound,
  conflict,
  asyncHandler,
  notFoundHandler,
  errorHandler,
};
