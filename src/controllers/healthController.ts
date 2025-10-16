import { Request, Response } from 'express';
import { getHealthMetrics } from '../services/healthService';

/**
 * GET /health
 * Get service health metrics
 */
export const getHealth = (_req: Request, res: Response) => {
  try {
    const metrics = getHealthMetrics();

    // Set appropriate status code based on health
    const statusCode = metrics.status === 'healthy' ? 200 : metrics.status === 'degraded' ? 200 : 503;

    res.status(statusCode).json(metrics);
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({
        error: 'Internal Server Error',
        details: [error.message],
      });
    }
  }
};
