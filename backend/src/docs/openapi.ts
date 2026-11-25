import type { Express } from 'express';
import swaggerUi from 'swagger-ui-express';

const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'ADAFA API',
    version: '1.0.0',
    description: 'API REST — Sistema de Gestão de Adoções da ONG ADAFA',
  },
  servers: [{ url: 'http://localhost:3333' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          error: {
            type: 'object',
            properties: {
              code: { type: 'string' },
              message: { type: 'string' },
              details: { type: 'array', items: {} },
            },
          },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        summary: 'Health check',
        responses: { '200': { description: 'OK' } },
      },
    },
    '/api/v1/auth/login': {
      post: {
        summary: 'Login',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Token e usuário' },
          '401': { description: 'Credenciais inválidas' },
        },
      },
    },
    '/api/v1/auth/me': {
      get: {
        summary: 'Usuário autenticado',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'OK' }, '401': { description: 'Não autenticado' } },
      },
    },
    '/api/v1/animals': {
      get: {
        summary: 'Listar animais públicos',
        parameters: [
          { name: 'species', in: 'query', schema: { type: 'string', enum: ['dog', 'cat'] } },
          { name: 'sex', in: 'query', schema: { type: 'string', enum: ['male', 'female'] } },
          { name: 'size', in: 'query', schema: { type: 'string', enum: ['P', 'M', 'G'] } },
          {
            name: 'status',
            in: 'query',
            schema: { type: 'string', enum: ['available', 'adopted'], default: 'available' },
          },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 12, maximum: 50 } },
        ],
        responses: { '200': { description: 'Lista paginada. Animais adotados incluem a data da adoção.' } },
      },
    },
    '/api/v1/animals/{id}': {
      get: {
        summary: 'Detalhe público do animal',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'OK' }, '404': { description: 'Não encontrado' } },
      },
    },
    '/api/v1/adoption-requests': {
      post: {
        summary: 'Criar solicitação de adoção',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: [
                  'animalId',
                  'applicantName',
                  'applicantWhatsapp',
                  'applicantEmail',
                  'city',
                  'neighborhood',
                  'housingType',
                  'hasOtherPets',
                  'agreedToTerms',
                ],
                properties: {
                  animalId: { type: 'string', format: 'uuid' },
                  applicantName: { type: 'string' },
                  applicantWhatsapp: { type: 'string' },
                  applicantEmail: { type: 'string', format: 'email' },
                  city: { type: 'string' },
                  neighborhood: { type: 'string' },
                  housingType: { type: 'string', enum: ['house', 'apartment'] },
                  hasOtherPets: { type: 'boolean' },
                  agreedToTerms: { type: 'boolean', enum: [true] },
                },
              },
            },
          },
        },
        responses: { '201': { description: 'Criada' }, '409': { description: 'Animal indisponível' } },
      },
    },
    '/api/v1/public-settings': {
      get: {
        summary: 'Configurações públicas (Pix/WhatsApp)',
        responses: { '200': { description: 'OK' } },
      },
    },
    '/api/v1/admin/animals': {
      get: {
        summary: 'Listar animais (admin)',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'OK' } },
      },
      post: {
        summary: 'Criar animal',
        security: [{ bearerAuth: [] }],
        responses: { '201': { description: 'Criado' } },
      },
    },
    '/api/v1/admin/animals/{id}': {
      get: { summary: 'Detalhe admin', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }], responses: { '200': { description: 'OK' } } },
      patch: { summary: 'Atualizar animal', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }], responses: { '200': { description: 'OK' } } },
      delete: { summary: 'Exclusão lógica', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }], responses: { '204': { description: 'Removido' }, '409': { description: 'Pendências' } } },
    },
    '/api/v1/admin/animals/{id}/photo': {
      post: {
        summary: 'Upload foto principal',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: {
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                properties: { photo: { type: 'string', format: 'binary' } },
              },
            },
          },
        },
        responses: { '200': { description: 'OK' }, '413': { description: 'Arquivo grande' }, '415': { description: 'Tipo inválido' } },
      },
    },
    '/api/v1/admin/animals/{id}/mark-adopted': {
      post: {
        summary: 'Adoção manual',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '201': { description: 'Criada' }, '409': { description: 'Conflito' } },
      },
    },
    '/api/v1/admin/adoption-requests': {
      get: { summary: 'Listar solicitações', security: [{ bearerAuth: [] }], responses: { '200': { description: 'OK' } } },
    },
    '/api/v1/admin/adoption-requests/{id}': {
      get: { summary: 'Detalhe solicitação', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }], responses: { '200': { description: 'OK' } } },
    },
    '/api/v1/admin/adoption-requests/{id}/approve': {
      post: { summary: 'Aprovar solicitação', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }], responses: { '200': { description: 'OK' }, '409': { description: 'Conflito' } } },
    },
    '/api/v1/admin/adoption-requests/{id}/reject': {
      post: { summary: 'Rejeitar solicitação', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }], responses: { '200': { description: 'OK' } } },
    },
    '/api/v1/admin/adoptions': {
      get: { summary: 'Histórico de adoções', security: [{ bearerAuth: [] }], responses: { '200': { description: 'OK' } } },
    },
    '/api/v1/admin/dashboard/summary': {
      get: { summary: 'Indicadores', security: [{ bearerAuth: [] }], responses: { '200': { description: 'OK' } } },
    },
    '/api/v1/admin/users': {
      get: { summary: 'Listar usuários', security: [{ bearerAuth: [] }], responses: { '200': { description: 'OK' } } },
      post: { summary: 'Criar usuário', security: [{ bearerAuth: [] }], responses: { '201': { description: 'Criado' } } },
    },
    '/api/v1/admin/users/{id}': {
      patch: { summary: 'Atualizar usuário', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }], responses: { '200': { description: 'OK' } } },
    },
    '/api/v1/admin/settings': {
      get: { summary: 'Configurações admin', security: [{ bearerAuth: [] }], responses: { '200': { description: 'OK' } } },
      patch: { summary: 'Atualizar configurações', security: [{ bearerAuth: [] }], responses: { '200': { description: 'OK' } } },
    },
  },
};

export function setupSwagger(app: Express) {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));
  app.get('/api-docs.json', (_req, res) => {
    res.json(openApiSpec);
  });
}
