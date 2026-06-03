const err = { description: 'Error', content: { 'application/json': { schema: { type: 'object' } } } };
const page = [
  { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
  { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
];
const openapi = {
  openapi: '3.0.3',
  info: { title: 'TZW Inspection & Maintenance Service', version: '1.0.0', description: 'Schedule inspections and log maintenance.' },
  servers: [{ url: 'http://localhost:8080/api' }, { url: 'http://localhost:4003' }],
  tags: [{ name: 'Inspections' }, { name: 'Maintenance' }],
  components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
  security: [{ bearerAuth: [] }],
  paths: {
    '/inspections': {
      get: { tags: ['Inspections'], summary: 'List inspections (paginated)', parameters: [...page, { name: 'status', in: 'query', schema: { type: 'string' } }], responses: { 200: { description: 'OK' } } },
      post: {
        tags: ['Inspections'], summary: 'Schedule an inspection',
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['extinguisherId', 'scheduledDate'], properties: { extinguisherId: { type: 'string', format: 'uuid' }, scheduledDate: { type: 'string', format: 'date' }, scheduledTime: { type: 'string', example: '09:00' }, assignedInspectorId: { type: 'string', format: 'uuid' }, notes: { type: 'string' } } } } } },
        responses: { 201: { description: 'Created' }, 400: err },
      },
    },
    '/inspections/{id}': {
      get: { tags: ['Inspections'], summary: 'Get inspection', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'OK' }, 404: err } },
      put: { tags: ['Inspections'], summary: 'Update inspection (admin/inspector)', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'OK' } } },
      delete: { tags: ['Inspections'], summary: 'Delete inspection (admin)', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'OK' } } },
    },
    '/inspections/stats': { get: { tags: ['Inspections'], summary: 'Inspection status counts', responses: { 200: { description: 'OK' } } } },
    '/maintenance': {
      get: { tags: ['Maintenance'], summary: 'List maintenance logs (paginated)', parameters: page, responses: { 200: { description: 'OK' } } },
      post: {
        tags: ['Maintenance'], summary: 'Log maintenance (admin/inspector)',
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['extinguisherId', 'actionTaken', 'maintenanceDate'], properties: { extinguisherId: { type: 'string', format: 'uuid' }, inspectionId: { type: 'string', format: 'uuid' }, actionTaken: { type: 'string' }, maintenanceDate: { type: 'string', format: 'date' }, issuesIdentified: { type: 'string' }, notes: { type: 'string' }, recommendations: { type: 'string' } } } } } },
        responses: { 201: { description: 'Created' } },
      },
    },
    '/maintenance/stats': { get: { tags: ['Maintenance'], summary: 'Maintenance stats', responses: { 200: { description: 'OK' } } } },
  },
};
module.exports = { openapi };
