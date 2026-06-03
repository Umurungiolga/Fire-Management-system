const { badRequest } = require('./errors');

/**
 * Joi validation middleware factory.
 * @param {object} schema - { body, query, params } Joi schemas (any subset).
 *
 * Validates and replaces the request parts with the sanitised values so
 * downstream handlers receive clean, typed data.
 */
function validate(schema) {
  return (req, res, next) => {
    const errors = [];
    for (const key of ['params', 'query', 'body']) {
      if (!schema[key]) continue;
      const { error, value } = schema[key].validate(req[key], {
        abortEarly: false,
        stripUnknown: true,
        convert: true,
      });
      if (error) {
        errors.push(...error.details.map((d) => ({ field: d.path.join('.'), message: d.message })));
      } else {
        // query/params are read-only getters in Express 5; assign per-key.
        if (key === 'body') req.body = value;
        else Object.assign(req[key], value);
      }
    }
    if (errors.length) return next(badRequest('Validation failed', errors));
    return next();
  };
}

module.exports = { validate };
