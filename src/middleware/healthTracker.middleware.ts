import { Request, Response, NextFunction } from 'express';
import { RequestLog } from '../types/health.types';

// In-memory storage for request metrics
const requestLogs: RequestLog[] = [];
const MAX_LOGS = 1000; // Keep last 1000 requests
let errorCount = 0;
let totalRequests = 0;

/**
 * Middleware to track request metrics for health endpoint
 */
export const trackRequest = (_req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();
  totalRequests++;

  // Capture response
  const originalSend = res.send;
  res.send = function (data) {
    const duration = Date.now() - startTime;
    const success = res.statusCode < 400;

    if (!success) {
      errorCount++;
    }

    // Add to logs
    requestLogs.push({
      timestamp: startTime,
      duration,
      success,
    });

    // Keep only last MAX_LOGS entries
    if (requestLogs.length > MAX_LOGS) {
      requestLogs.shift();
    }

    return originalSend.call(this, data);
  };

  next();
};

/**
 * Get request metrics for health reporting
 */
export const getRequestMetrics = () => {
  return {
    logs: [...requestLogs],
    errorCount,
    totalRequests,
  };
};

/**
 * Reset metrics (useful for testing)
 */
export const resetMetrics = () => {
  requestLogs.length = 0;
  errorCount = 0;
  totalRequests = 0;
};
