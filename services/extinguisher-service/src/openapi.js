const err = { description: 'Error', content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, error: { type: 'object' } } } } } };
const ext = {
  type: 'object',
  properties: {
    id: { type: 'string', format: 'uuid' },
    serialNumber: { type: 'string' },
    location: { type: 'string' },
    type: { type: 'string', enum: ['water', 'co2', 'foam', 'dry_chemical'] },
    size: { type: 'string', enum: ['1.5lb', '5lb', '9lb', '12lb'] },
    installationDate: { type: 'string', format: 'date' },
    expiryDate: { type: 'string', format: 'date' },
    status: { type: 'string', enum: ['active', 'maintenance', 'expired', 'decommissioned'] },
  },
};
const body = { required: true, content: { 'application/json': { schema: ext } } };

const openapi = {
  openapi: '3.0.3',
  info: { title: 'TZW Fire Extinguisher Service', version: '1.0.0', description: 'CRUD for fire extinguisher inventory.' },
  servers: [{ url: 'http://localhost:8080/api', description: 'Via Gateway' }, { url: 'http://localhost:4002', description: 'Direct' }],
  tags: [{ name: 'Extinguishers' }],
  components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } }, schemas: { Extinguisher: ext } },
  security: [{ bearerAuth: [] }],
  paths: {
    '/extinguishers': {
      get: {
        tags: ['Extinguishers'], summary: 'List extinguishers (paginated)',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'status', in: 'query', schema: { type: 'string' } },
          { name: 'type', in: 'query', schema: { type: 'string' } },
        ],
        responses: { 200: { description: 'OK' }, 401: err },
      },
      post: { tags: ['Extinguishers'], summary: 'Register extinguisher (admin/inspector)', requestBody: body, responses: { 201: { description: 'Created' }, 409: err } },
    },
    '/extinguishers/{id}': {
      get: { tags: ['Extinguishers'], summary: 'Get by id', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'OK' }, 404: err } },
      put: { tags: ['Extinguishers'], summary: 'Update (admin/inspector)', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], requestBody: body, responses: { 200: { description: 'OK' }, 404: err } },
      delete: { tags: ['Extinguishers'], summary: 'Delete (admin)', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'OK' }, 404: err } },
    },
    '/extinguishers/stats': { get: { tags: ['Extinguishers'], summary: 'Aggregate inventory stats', responses: { 200: { description: 'OK' } } } },
  },
};
module.exports = { openapi };
