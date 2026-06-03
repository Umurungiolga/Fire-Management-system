const Joi = require('joi');
const { paginationSchema } = require('@twz/common');

const TYPES = ['water', 'co2', 'foam', 'dry_chemical'];
const SIZES = ['1.5lb', '5lb', '9lb', '12lb'];
const STATUSES = ['active', 'maintenance', 'expired', 'decommissioned'];

module.exports = {
  TYPES,
  SIZES,
  STATUSES,
  create: {
    body: Joi.object({
      serialNumber: Joi.string().trim().min(3).max(80).required(),
      location: Joi.string().trim().min(2).max(160).required(),
      type: Joi.string().valid(...TYPES).required(),
      size: Joi.string().valid(...SIZES).required(),
      installationDate: Joi.date().iso().required(),
      expiryDate: Joi.date().iso().min(Joi.ref('installationDate')).required().messages({
        'date.min': 'expiryDate must be on or after installationDate',
      }),
      status: Joi.string().valid(...STATUSES).default('active'),
    }),
  },
  update: {
    params: Joi.object({ id: Joi.string().uuid().required() }),
    body: Joi.object({
      serialNumber: Joi.string().trim().min(3).max(80),
      location: Joi.string().trim().min(2).max(160),
      type: Joi.string().valid(...TYPES),
      size: Joi.string().valid(...SIZES),
      installationDate: Joi.date().iso(),
      expiryDate: Joi.date().iso(),
      status: Joi.string().valid(...STATUSES),
    }).min(1),
  },
  list: {
    query: paginationSchema(
      ['created_at', 'serial_number', 'location', 'expiry_date', 'status', 'type'],
      'created_at'
    ).keys({
      status: Joi.string().valid(...STATUSES),
      type: Joi.string().valid(...TYPES),
    }),
  },
  idParam: { params: Joi.object({ id: Joi.string().uuid().required() }) },
};
