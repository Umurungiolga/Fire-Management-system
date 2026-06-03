const errorResponse = {
  description: 'Error',
  content: {
    'application/json': {
      schema: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          error: {
            type: 'object',
            properties: { message: { type: 'string' }, details: {} },
          },
        },
      },
    },
  },
};

const userSchema = {
  type: 'object',
  properties: {
    id: { type: 'string', format: 'uuid' },
    firstName: { type: 'string' },
    lastName: { type: 'string' },
    email: { type: 'string', format: 'email' },
    role: { type: 'string', enum: ['admin', 'inspector', 'user'] },
    isActive: { type: 'boolean' },
    createdAt: { type: 'string', format: 'date-time' },
  },
};

const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'TZW User & Authentication Service',
    version: '1.0.0',
    description: 'Handles registration, JWT authentication, RBAC, and profile management.',
  },
  servers: [
    { url: 'http://localhost:8080/api', description: 'Via API Gateway' },
    { url: 'http://localhost:4001', description: 'Direct' },
  ],
  tags: [
    { name: 'Auth', description: 'Authentication & session management' },
    { name: 'Users', description: 'Profile and admin user management' },
  ],
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas: { User: userSchema },
  },
  paths: {
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['firstName', 'lastName', 'email', 'password'],
                properties: {
                  firstName: { type: 'string', example: 'Jane' },
                  lastName: { type: 'string', example: 'Doe' },
                  email: { type: 'string', format: 'email', example: 'jane@twz.com' },
                  password: { type: 'string', example: 'Passw0rd123' },
                  role: { type: 'string', enum: ['admin', 'inspector', 'user'], description: 'Admin token required to set' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Created' }, 400: errorResponse, 409: errorResponse },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Log in and obtain JWT tokens',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email', example: 'admin@twz.com' },
                  password: { type: 'string', example: 'Admin@123' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'OK' }, 401: errorResponse },
      },
    },
    '/auth/refresh': {
      post: { tags: ['Auth'], summary: 'Rotate access token using a refresh token', responses: { 200: { description: 'OK' }, 401: errorResponse } },
    },
    '/auth/logout': {
      post: { tags: ['Auth'], summary: 'Revoke a refresh token', responses: { 200: { description: 'OK' } } },
    },
    '/auth/forgot-password': {
      post: { tags: ['Auth'], summary: 'Request a password reset token', responses: { 200: { description: 'OK' } } },
    },
    '/auth/reset-password': {
      post: { tags: ['Auth'], summary: 'Reset password using a reset token', responses: { 200: { description: 'OK' }, 400: errorResponse } },
    },
    '/users/me': {
      get: { tags: ['Users'], summary: 'Get current profile', security: [{ bearerAuth: [] }], responses: { 200: { description: 'OK' }, 401: errorResponse } },
      put: { tags: ['Users'], summary: 'Update current profile', security: [{ bearerAuth: [] }], responses: { 200: { description: 'OK' } } },
    },
    '/users/me/password': {
      put: { tags: ['Users'], summary: 'Change own password', security: [{ bearerAuth: [] }], responses: { 200: { description: 'OK' }, 401: errorResponse } },
    },
    '/users': {
      get: {
        tags: ['Users'],
        summary: 'List users (admin, paginated)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'role', in: 'query', schema: { type: 'string', enum: ['admin', 'inspector', 'user'] } },
        ],
        responses: { 200: { description: 'OK' }, 403: errorResponse },
      },
    },
    '/users/{id}': {
      get: { tags: ['Users'], summary: 'Get user by id (admin)', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }], responses: { 200: { description: 'OK' }, 404: errorResponse } },
      put: { tags: ['Users'], summary: 'Update user (admin)', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }], responses: { 200: { description: 'OK' } } },
      delete: { tags: ['Users'], summary: 'Delete user (admin)', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }], responses: { 200: { description: 'OK' }, 404: errorResponse } },
    },
  },
};

module.exports = { openapi };
