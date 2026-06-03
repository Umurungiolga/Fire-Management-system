const jwt = require('jsonwebtoken');
const { unauthorized, forbidden } = require('./errors');

const ACCESS_SECRET = () => process.env.JWT_SECRET || 'dev-access-secret';
const REFRESH_SECRET = () => process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret';

/** Roles supported by the system. */
const ROLES = Object.freeze({ ADMIN: 'admin', INSPECTOR: 'inspector', USER: 'user' });

function signAccessToken(payload) {
  return jwt.sign(payload, ACCESS_SECRET(), { expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m' });
}

function signRefreshToken(payload) {
  return jwt.sign(payload, REFRESH_SECRET(), { expiresIn: process.env.JWT_REFRESH_EXPIRES || '7d' });
}

function verifyAccessToken(token) {
  return jwt.verify(token, ACCESS_SECRET());
}

function verifyRefreshToken(token) {
  return jwt.verify(token, REFRESH_SECRET());
}

/**
 * Express middleware: validates the Bearer access token and attaches `req.user`.
 * Used by every protected route across all microservices (shared JWT secret).
 */
function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(unauthorized('Missing or malformed Authorization header'));
  }
  try {
    const decoded = verifyAccessToken(token);
    req.user = { id: decoded.sub, email: decoded.email, role: decoded.role };
    return next();
  } catch (err) {
    const msg = err.name === 'TokenExpiredError' ? 'Access token expired' : 'Invalid access token';
    return next(unauthorized(msg));
  }
}

/**
 * Express middleware factory: Role-Based Access Control.
 * Usage: router.delete('/:id', authenticate, authorize('admin'), handler)
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) return next(unauthorized());
    if (allowedRoles.length && !allowedRoles.includes(req.user.role)) {
      return next(forbidden(`Requires one of roles: ${allowedRoles.join(', ')}`));
    }
    return next();
  };
}

module.exports = {
  ROLES,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  authenticate,
  authorize,
};
