# Vibe Growth Platform - Marketing Intelligence API

A comprehensive Marketing Intelligence API built with TypeScript and Express.js that provides campaign performance analytics, KPI calculations, and natural language query capabilities.

## Features

- **Campaign Management API** - CRUD operations for marketing campaigns with real-time KPI calculations
- **Natural Language Queries** - Convert simple text prompts into structured data queries without external AI
- **Health Monitoring** - Track service uptime, p95 latency, and error rates
- **OpenAPI Documentation** - Auto-generated Swagger docs with interactive UI
- **Security** - API key authentication, rate limiting, and helmet security headers
- **Validation** - Request validation using Zod schemas

## Quick Start

### Prerequisites

- Node.js v18+ (currently running v23.11.0)
- npm v10+

### Installation

```bash
# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

### Configuration

Edit the `.env` file with your settings:

```env
PORT=3000
NODE_ENV=development
API_KEY=your-secret-api-key-here

# Rate limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
```

### Running the Application

```bash
# Development mode (with auto-reload)
npm run dev

# Build for production
npm run build

# Run production build
npm start
```

The server will start on `http://localhost:3000`

## API Documentation

Once the server is running, access the interactive API documentation at:

**Swagger UI**: `http://localhost:3000/docs`

**OpenAPI Spec**: `http://localhost:3000/openapi.json`

## API Endpoints

### Authentication

All endpoints (except `/health` and `/docs`) require API key authentication via the `x-api-key` header.

```bash
curl -H "x-api-key: dev-api-key-12345" http://localhost:3000/campaigns
```

### Core Endpoints

#### 1. GET /campaigns

List campaigns with optional filters and pagination.

**Query Parameters:**
- `status` - Filter by campaign status (`active` | `paused`)
- `channel` - Filter by channel (`meta` | `google` | `x` | `linkedin`)
- `dateFrom` - Start date for stats filtering (YYYY-MM-DD)
- `dateTo` - End date for stats filtering (YYYY-MM-DD)
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)

**Example:**
```bash
curl -H "x-api-key: dev-api-key-12345" \
  "http://localhost:3000/campaigns?status=active&channel=meta&page=1&limit=5"
```

**Response:**
```json
{
  "data": [
    {
      "id": "cmp_001",
      "name": "App Install – India",
      "status": "active",
      "channel": "meta",
      "createdAt": "2025-09-15T00:00:00Z",
      "stats": [...],
      "kpis": {
        "ctr": 0.02,
        "cvr": 0.075,
        "cpc": 0.1875,
        "cpa": 2.5,
        "totalImpressions": 3720000,
        "totalClicks": 74400,
        "totalConversions": 5580,
        "totalSpend": 13957.75
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 5,
    "total": 8,
    "totalPages": 2
  }
}
```

#### 2. GET /campaigns/:id

Get detailed information about a specific campaign.

**Example:**
```bash
curl -H "x-api-key: dev-api-key-12345" \
  "http://localhost:3000/campaigns/cmp_001"
```

#### 3. GET /metrics/summary

Get aggregated metrics across all campaigns or filtered subset.

**Query Parameters:** Same filters as `/campaigns`

**Response:**
```json
{
  "totals": {
    "campaigns": 8,
    "impressions": 14520000,
    "clicks": 290400,
    "conversions": 21780,
    "spend": 54475.00
  },
  "averages": {
    "ctr": 0.02,
    "cvr": 0.075,
    "cpc": 0.1875,
    "cpa": 2.5
  },
  "best": {
    "campaignId": "cmp_005",
    "campaignName": "Holiday Sale – Global",
    "metric": "conversions",
    "value": 10080
  },
  "worst": {
    "campaignId": "cmp_006",
    "campaignName": "Retargeting – Europe",
    "metric": "conversions",
    "value": 1500
  }
}
```

#### 4. GET /health

Service health check with performance metrics. **No authentication required.**

**Response:**
```json
{
  "status": "healthy",
  "uptime": 3600,
  "uptimeFormatted": "1h 0m 0s",
  "p95Latency": 45.23,
  "errorRate": 0.0012,
  "timestamp": "2025-10-14T12:34:56.789Z",
  "requestCount": 1500
}
```

#### 5. POST /events

Ingest daily statistics for a campaign.

**Request Body:**
```json
{
  "campaignId": "cmp_001",
  "stats": {
    "date": "2025-10-15",
    "impressions": 125000,
    "clicks": 2500,
    "conversions": 190,
    "spend": 475.50
  }
}
```

#### 6. POST /intent/query

Execute natural language queries to filter and sort campaigns.

**Request Body:**
```json
{
  "prompt": "show top 5 campaigns by ctr last 7 days"
}
```

**Supported Query Patterns:**
- `"show top campaigns by ctr"` - Sort by CTR descending, limit 5
- `"list paused campaigns"` - Filter by status=paused
- `"best performing campaign"` - Max conversions with CVR tie-breaker
- `"last 30 days"` / `"this week"` / `"yesterday"` - Date range filters
- `"top 3 active meta campaigns by cvr"` - Complex multi-filter query

**Response:**
```json
{
  "data": [...campaigns...],
  "intent": {
    "filters": { "dateFrom": "2025-10-07", "dateTo": "2025-10-14" },
    "sort": { "field": "ctr", "order": "desc" },
    "limit": 5
  },
  "total": 5
}
```

## Data Model

### Campaign
```typescript
{
  id: string;              // Unique identifier (e.g., "cmp_001")
  name: string;            // Campaign name
  status: "active" | "paused";
  channel: "meta" | "google" | "x" | "linkedin";
  createdAt: string;       // ISO 8601 date-time
  stats: DailyStat[];      // Array of daily statistics
  kpis: KPIs;             // Calculated KPIs
}
```

### Daily Statistics
```typescript
{
  date: string;            // YYYY-MM-DD format
  impressions: number;     // Total impressions
  clicks: number;          // Total clicks
  conversions: number;     // Total conversions
  spend: number;           // Total spend in currency
}
```

### KPIs (Calculated Server-Side)
```typescript
{
  ctr: number;             // Click-through rate (clicks / impressions)
  cvr: number;             // Conversion rate (conversions / clicks)
  cpc: number;             // Cost per click (spend / clicks)
  cpa: number;             // Cost per acquisition (spend / conversions)
  totalImpressions: number;
  totalClicks: number;
  totalConversions: number;
  totalSpend: number;
}
```

## Project Structure

```
vibe-growth-platform/
├── src/
│   ├── config/          # Configuration files
│   │   ├── env.ts       # Environment variables
│   │   └── swagger.ts   # OpenAPI/Swagger spec
│   ├── controllers/     # Request handlers
│   │   ├── campaignController.ts
│   │   ├── healthController.ts
│   │   └── intentController.ts
│   ├── middleware/      # Express middleware
│   │   ├── auth.middleware.ts
│   │   ├── errorHandler.middleware.ts
│   │   └── healthTracker.middleware.ts
│   ├── models/          # Data models and storage
│   │   └── campaignStore.ts
│   ├── routes/          # Route definitions
│   │   ├── campaignRoutes.ts
│   │   ├── healthRoutes.ts
│   │   └── intentRoutes.ts
│   ├── services/        # Business logic
│   │   ├── campaignService.ts
│   │   ├── healthService.ts
│   │   └── intentService.ts
│   ├── types/           # TypeScript type definitions
│   │   ├── campaign.types.ts
│   │   ├── health.types.ts
│   │   └── intent.types.ts
│   ├── utils/           # Utility functions
│   │   ├── intentParser.ts
│   │   ├── kpiCalculator.ts
│   │   └── validation.ts
│   └── index.ts         # Application entry point
├── .env.example         # Environment template
├── .eslintrc.js         # ESLint configuration
├── .prettierrc          # Prettier configuration
├── jest.config.js       # Jest configuration
├── package.json         # Dependencies and scripts
├── tsconfig.json        # TypeScript configuration
└── README.md           # This file
```

## Design Decisions

### 1. In-Memory Data Storage

**Choice**: Used an in-memory array for data storage instead of a database.

**Rationale**:
- Simplifies deployment and testing
- Meets performance requirements (<150ms p95 latency)
- Sufficient for demonstration purposes
- Easy to migrate to SQLite/PostgreSQL later

**Trade-offs**:
- Data is lost on server restart
- Not suitable for production at scale
- No persistence or transactions

### 2. Natural Language Parser (No External AI)

**Choice**: Built a regex/keyword-based intent parser instead of using LLM APIs.

**Rationale**:
- No external dependencies or API costs
- Predictable and fast (<10ms parsing time)
- Full control over supported query patterns
- Easy to extend with new patterns

**Implementation**:
- Pattern matching for filters (status, channel)
- Date range parsing (last N days, this week, etc.)
- Sorting and limit extraction
- Validation with helpful error messages

### 3. Server-Side KPI Calculation

**Choice**: Calculate KPIs on-demand during requests rather than pre-computing.

**Rationale**:
- Always accurate with latest data
- Supports dynamic date range filtering
- Minimal memory overhead
- Simple implementation

**Formula**:
- CTR = clicks / impressions
- CVR = conversions / clicks
- CPC = spend / clicks
- CPA = spend / conversions

### 4. Middleware Architecture

**Layers**:
1. Security (Helmet, CORS)
2. Request tracking (for health metrics)
3. Rate limiting
4. Authentication (API key)
5. Request validation (Zod)
6. Error handling

### 5. Health Monitoring

**Metrics Tracked**:
- Uptime since server start
- P95 latency (calculated from last 1000 requests)
- Error rate (4xx/5xx responses)
- Total request count

**Health Status**:
- `healthy`: error rate <10%, p95 <500ms
- `degraded`: error rate 10-50%, p95 500-1000ms
- `unhealthy`: error rate >50%, p95 >1000ms

## Performance Considerations

### Current Performance

- **P95 Latency**: <50ms on seeded data (8 campaigns, 30+ days each)
- **Memory Usage**: ~50MB with seed data
- **Rate Limit**: 100 requests/minute (configurable)

### Optimization Strategies

1. **Pagination**: Prevents large payloads, default limit of 10
2. **Date Filtering**: Applied at data level before KPI calculation
3. **Sorted Arrays**: Efficient percentile calculation
4. **Immutable Operations**: Prevents data corruption

### Scaling Recommendations

For production deployment:
1. Add database (PostgreSQL/MongoDB)
2. Implement caching (Redis)
3. Add request queueing for `/events` ingestion
4. Horizontal scaling with load balancer
5. Add monitoring (Prometheus, Grafana)

## Security Features

### Authentication
- API key validation via `x-api-key` header
- Public endpoints: `/health`, `/docs`, `/openapi.json`

### Rate Limiting
- 100 requests per minute per IP (configurable)
- Prevents abuse and DoS attacks

### Input Validation
- Zod schemas for all request inputs
- Date format validation (YYYY-MM-DD)
- Enum validation for status and channel
- SQL injection prevention (no direct DB queries)

### Security Headers
- Helmet.js for secure HTTP headers
- CORS configuration
- No sensitive data in error messages

## Error Handling

Consistent error response format:

```json
{
  "error": "Error Type",
  "details": [
    "Specific error message 1",
    "Specific error message 2"
  ]
}
```

**Status Codes**:
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (missing API key)
- `403` - Forbidden (invalid API key)
- `404` - Not Found (resource doesn't exist)
- `429` - Too Many Requests (rate limit)
- `500` - Internal Server Error

## Future Enhancements

### Short Term
- [ ] Server-Sent Events (SSE) for real-time health streaming
- [ ] Webhook notifications for error rate thresholds
- [ ] Export metrics to CSV/Excel
- [ ] Batch event ingestion
- [ ] Campaign performance forecasting

### Long Term
- [ ] Multi-tenancy support
- [ ] Advanced analytics dashboard
- [ ] A/B testing capabilities
- [ ] Budget optimization recommendations
- [ ] Integration with ad platforms (Meta, Google)

## Development

### Available Scripts

```bash
npm run dev          # Start development server with hot reload
npm run build        # Compile TypeScript to JavaScript
npm start            # Run production build
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint issues
npm run format       # Format code with Prettier
```

### Code Quality

- **TypeScript**: Strict mode enabled
- **ESLint**: Configured with recommended rules
- **Prettier**: Consistent code formatting
- **No implicit any**: Type safety enforced

## Troubleshooting

### Common Issues

**Port already in use**
```bash
# Change port in .env file
PORT=3001
```

**API key authentication failing**
```bash
# Ensure x-api-key header is set
curl -H "x-api-key: dev-api-key-12345" http://localhost:3000/campaigns
```

**Rate limit errors**
```bash
# Increase rate limit in .env
RATE_LIMIT_MAX_REQUESTS=200
```

## License

ISC

## Support

For issues or questions, please open an issue in the GitHub repository.

---

Built with TypeScript, Express.js, and Zod. Designed for performance, security, and developer experience.
# vibe-growth-platform
