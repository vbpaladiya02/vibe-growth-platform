import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import { swaggerDocument } from './config/swagger';
import { trackRequest } from './middleware/healthTracker.middleware';
import { validateApiKey } from './middleware/auth.middleware';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.middleware';
import campaignRoutes from './routes/campaignRoutes';
import intentRoutes from './routes/intentRoutes';
import healthRoutes from './routes/healthRoutes';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors());

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request tracking (for health metrics)
app.use(trackRequest);

// Rate limiting
const limiter = rateLimit({
  windowMs: env.rateLimit.windowMs,
  max: env.rateLimit.maxRequests,
  message: {
    error: 'Too Many Requests',
    details: ['Rate limit exceeded. Please try again later.'],
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);

// Swagger documentation (public, no auth required)
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Export OpenAPI spec as JSON
app.get('/openapi.json', (_req, res) => {
  res.json(swaggerDocument);
});

// Health check (public, no auth required)
app.use('/', healthRoutes);

// Protected routes (require API key)
app.use('/', validateApiKey, campaignRoutes);
app.use('/', validateApiKey, intentRoutes);

// 404 handler
app.use(notFoundHandler);

// Error handler
app.use(errorHandler);

// Start server
const server = app.listen(env.port, () => {
  console.log(`🚀 Server running on http://localhost:${env.port}`);
  console.log(`📚 API Documentation: http://localhost:${env.port}/docs`);
  console.log(`🔑 API Key: ${env.apiKey}`);
  console.log(`💚 Health Check: http://localhost:${env.port}/health`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
  });
});

export default app;
