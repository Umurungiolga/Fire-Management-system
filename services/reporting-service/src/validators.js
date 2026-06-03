const Joi = require('joi');
const { validate } = require('@twz/common');

const exportQuery = Joi.object({
  format: Joi.string().valid('pdf', 'csv').default('pdf'),
  dataset: Joi.string().valid('inventory', 'compliance').default('inventory'),
});

const validateExport = validate({ query: exportQuery });

module.exports = { validateExport };
