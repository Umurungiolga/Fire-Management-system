const express = require('express');
const { validate, authenticate, authorize, authLimiter } = require('@twz/common');
const v = require('./validators');
const { authController } = require('./controllers/authController');
const { userController } = require('./controllers/userController');

const router = express.Router();

// ---- Optional auth: populate req.user if a token is present (used by /register) ----
function optionalAuth(req, res, next) {
  if (req.headers.authorization) return authenticate(req, res, next);
  return next();
}

// ===== Authentication =====
const auth = express.Router();
auth.post('/register', authLimiter(), optionalAuth, validate(v.register), authController.register);
auth.post('/login', authLimiter(), validate(v.login), authController.login);
auth.post('/refresh', validate(v.refresh), authController.refresh);
auth.post('/logout', authController.logout);
auth.post('/forgot-password', authLimiter(), validate(v.forgotPassword), authController.forgotPassword);
auth.post('/reset-password', authLimiter(), validate(v.resetPassword), authController.resetPassword);
router.use('/auth', auth);

// ===== Users / Profiles =====
const users = express.Router();
users.use(authenticate); // everything below requires a valid access token

// Self-service profile
users.get('/me', userController.me);
users.put('/me', validate(v.updateProfile), userController.updateMe);
users.put('/me/password', validate(v.changePassword), userController.changePassword);

// Admin-only user management
users.get('/', authorize('admin'), validate(v.listUsers), userController.list);
users.get('/:id', authorize('admin'), validate(v.idParam), userController.getById);
users.put('/:id/approve', authorize('admin'), validate(v.idParam), userController.approveUser);
users.put('/:id', authorize('admin'), validate(v.adminUpdateUser), userController.adminUpdate);
users.delete('/:id', authorize('admin'), validate(v.idParam), userController.remove);
router.use('/users', users);

module.exports = { router };
