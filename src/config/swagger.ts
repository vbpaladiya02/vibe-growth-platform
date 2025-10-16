export const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Vibe Growth Platform - Marketing Intelligence API',
    version: '1.0.0',
    description:
      'A Marketing Intelligence API that provides campaign performance data, KPI calculations, and natural language query capabilities.',
    contact: {
      name: 'API Support',
    },
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Development server',
    },
  ],
  components: {
    securitySchemes: {
      ApiKeyAuth: {
        type: 'apiKey',
        in: 'header',
        name: 'x-api-key',
        description: 'API key for authentication',
      },
    },
    schemas: {
      Campaign: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'cmp_001' },
          name: { type: 'string', example: 'App Install – India' },
          status: { type: 'string', enum: ['active', 'paused'] },
          channel: { type: 'string', enum: ['meta', 'google', 'x', 'linkedin'] },
          createdAt: { type: 'string', format: 'date-time' },
          stats: {
            type: 'array',
            items: { $ref: '#/components/schemas/DailyStat' },
          },
          kpis: { $ref: '#/components/schemas/KPIs' },
        },
      },
      DailyStat: {
        type: 'object',
        properties: {
          date: { type: 'string', format: 'date', example: '2025-10-01' },
          impressions: { type: 'integer', example: 120000 },
          clicks: { type: 'integer', example: 2400 },
          conversions: { type: 'integer', example: 180 },
          spend: { type: 'number', format: 'float', example: 450.25 },
        },
      },
      KPIs: {
        type: 'object',
        properties: {
          ctr: { type: 'number', description: 'Click-through rate' },
          cvr: { type: 'number', description: 'Conversion rate' },
          cpc: { type: 'number', description: 'Cost per click' },
          cpa: { type: 'number', description: 'Cost per acquisition' },
          totalImpressions: { type: 'integer' },
          totalClicks: { type: 'integer' },
          totalConversions: { type: 'integer' },
          totalSpend: { type: 'number' },
        },
      },
      Error: {
        type: 'object',
        properties: {
          error: { type: 'string' },
          details: { type: 'array', items: { type: 'string' } },
        },
      },
    },
  },
  security: [{ ApiKeyAuth: [] }],
  paths: {
    '/health': {
      get: {
        summary: 'Health check endpoint',
        description: 'Returns service health metrics including uptime, p95 latency, and error rate',
        tags: ['Health'],
        security: [],
        responses: {
          200: {
            description: 'Service is healthy',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', enum: ['healthy', 'degraded', 'unhealthy'] },
                    uptime: { type: 'integer' },
                    uptimeFormatted: { type: 'string' },
                    p95Latency: { type: 'number' },
                    errorRate: { type: 'number' },
                    timestamp: { type: 'string' },
                    requestCount: { type: 'integer' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/campaigns': {
      get: {
        summary: 'List campaigns',
        description: 'Get a paginated list of campaigns with optional filters',
        tags: ['Campaigns'],
        parameters: [
          {
            name: 'status',
            in: 'query',
            schema: { type: 'string', enum: ['active', 'paused'] },
          },
          {
            name: 'channel',
            in: 'query',
            schema: { type: 'string', enum: ['meta', 'google', 'x', 'linkedin'] },
          },
          {
            name: 'dateFrom',
            in: 'query',
            schema: { type: 'string', format: 'date' },
          },
          {
            name: 'dateTo',
            in: 'query',
            schema: { type: 'string', format: 'date' },
          },
          {
            name: 'page',
            in: 'query',
            schema: { type: 'integer', default: 1 },
          },
          {
            name: 'limit',
            in: 'query',
            schema: { type: 'integer', default: 10 },
          },
        ],
        responses: {
          200: {
            description: 'Successful response',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/Campaign' },
                    },
                    pagination: {
                      type: 'object',
                      properties: {
                        page: { type: 'integer' },
                        limit: { type: 'integer' },
                        total: { type: 'integer' },
                        totalPages: { type: 'integer' },
                      },
                    },
                  },
                },
              },
            },
          },
          400: {
            description: 'Bad request',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/Error' } },
            },
          },
          401: {
            description: 'Unauthorized',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/Error' } },
            },
          },
        },
      },
    },
    '/campaigns/{id}': {
      get: {
        summary: 'Get campaign details',
        description: 'Get detailed information about a specific campaign',
        tags: ['Campaigns'],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
          {
            name: 'dateFrom',
            in: 'query',
            schema: { type: 'string', format: 'date' },
          },
          {
            name: 'dateTo',
            in: 'query',
            schema: { type: 'string', format: 'date' },
          },
        ],
        responses: {
          200: {
            description: 'Successful response',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Campaign' },
              },
            },
          },
          404: {
            description: 'Campaign not found',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/Error' } },
            },
          },
        },
      },
    },
    '/metrics/summary': {
      get: {
        summary: 'Get metrics summary',
        description: 'Get aggregated metrics including totals, averages, best and worst campaigns',
        tags: ['Metrics'],
        parameters: [
          {
            name: 'status',
            in: 'query',
            schema: { type: 'string', enum: ['active', 'paused'] },
          },
          {
            name: 'channel',
            in: 'query',
            schema: { type: 'string', enum: ['meta', 'google', 'x', 'linkedin'] },
          },
          {
            name: 'dateFrom',
            in: 'query',
            schema: { type: 'string', format: 'date' },
          },
          {
            name: 'dateTo',
            in: 'query',
            schema: { type: 'string', format: 'date' },
          },
        ],
        responses: {
          200: {
            description: 'Successful response',
          },
        },
      },
    },
    '/events': {
      post: {
        summary: 'Ingest campaign events',
        description: 'Add or update daily statistics for a campaign',
        tags: ['Events'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['campaignId', 'stats'],
                properties: {
                  campaignId: { type: 'string' },
                  stats: { $ref: '#/components/schemas/DailyStat' },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Event ingested successfully',
          },
          400: {
            description: 'Bad request',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/Error' } },
            },
          },
          404: {
            description: 'Campaign not found',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/Error' } },
            },
          },
        },
      },
    },
    '/intent/query': {
      post: {
        summary: 'Natural language query',
        description: 'Execute a natural language query to filter and sort campaigns',
        tags: ['Intent'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['prompt'],
                properties: {
                  prompt: {
                    type: 'string',
                    example: 'show top campaigns by ctr last 7 days',
                  },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Successful response',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/Campaign' },
                    },
                    intent: { type: 'object' },
                    total: { type: 'integer' },
                  },
                },
              },
            },
          },
          400: {
            description: 'Invalid query',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/Error' } },
            },
          },
        },
      },
    },
  },
};
