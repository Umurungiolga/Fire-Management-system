const Joi = require('joi');

/**
 * Reusable Joi schema for pagination + sorting query params.
 * Whitelist sortable columns per-route via `allowedSort`.
 */
function paginationSchema(allowedSort = ['created_at'], defaultSort = 'created_at') {
  return Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    sort: Joi.string().valid(...allowedSort).default(defaultSort),
    order: Joi.string().valid('asc', 'desc').insensitive().default('desc'),
    search: Joi.string().trim().allow('').max(120).optional(),
  });
}

/** Computes LIMIT/OFFSET from validated query params. */
function getPaging(query) {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;
  return { page, limit, offset: (page - 1) * limit };
}

/** Builds the standard paginated response envelope. */
function paginate(data, total, { page, limit }) {
  return {
    success: true,
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      hasNext: page * limit < total,
      hasPrev: page > 1,
    },
  };
}

module.exports = { paginationSchema, getPaging, paginate };
