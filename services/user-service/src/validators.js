const Joi = require('joi');
const { paginationSchema } = require('@twz/common');

const password = Joi.string().min(8).max(128).pattern(/[A-Za-z]/).pattern(/[0-9]/).messages({
  'string.pattern.base': 'Password must contain at least one letter and one number',
  'string.min': 'Password must be at least 8 characters',
});

const name = Joi.string().trim().min(2).max(60);
const email = Joi.string().trim().lowercase().email().max(255);

module.exports = {
  register: {
    body: Joi.object({
      firstName: name.required(),
      lastName: name.required(),
      email: email.required(),
      password: password.required(),
      experience: Joi.string().trim().max(500).optional().allow('', null),
      // role is optional; only admins may set non-default roles (enforced in controller)
      role: Joi.string().valid('admin', 'inspector', 'user').optional(),
    }),
  },
  login: {
    body: Joi.object({
      email: email.required(),
      password: Joi.string().required(),
    }),
  },
  refresh: {
    body: Joi.object({ refreshToken: Joi.string().optional() }),
  },
  updateProfile: {
    body: Joi.object({
      firstName: name,
      lastName: name,
      email,
      experience: Joi.string().trim().max(500).optional().allow('', null),
    }).min(1),
  },
  changePassword: {
    body: Joi.object({
      currentPassword: Joi.string().required(),
      newPassword: password.required(),
    }),
  },
  forgotPassword: {
    body: Joi.object({ email: email.required() }),
  },
  resetPassword: {
    body: Joi.object({
      token: Joi.string().required(),
      newPassword: password.required(),
    }),
  },
  listUsers: {
    query: paginationSchema(['created_at', 'first_name', 'last_name', 'email', 'role'], 'created_at').keys({
      role: Joi.string().valid('admin', 'inspector', 'user').optional(),
    }),
  },
  adminUpdateUser: {
    params: Joi.object({ id: Joi.string().uuid().required() }),
    body: Joi.object({
      firstName: name,
      lastName: name,
      email,
      role: Joi.string().valid('admin', 'inspector', 'user'),
      isActive: Joi.boolean(),
      experience: Joi.string().trim().max(500).optional().allow('', null),
    }).min(1),
  },
  idParam: {
    params: Joi.object({ id: Joi.string().uuid().required() }),
  },
};
