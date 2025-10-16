import { HealthMetrics } from '../types/health.types';
import { getRequestMetrics } from '../middleware/healthTracker.middleware';
import { formatUptime, calculatePercentile } from '../utils/kpiCalculator';

const startTime = Date.now();

/**
 * Get current health metrics
 */
export const getHealthMetrics = (): HealthMetrics => {
  const { logs, errorCount, totalRequests } = getRequestMetrics();

  // Calculate uptime
  const uptimeSeconds = (Date.now() - startTime) / 1000;

  // Calculate p95 latency
  const durations = logs.map((log) => log.duration).sort((a, b) => a - b);
  const p95Latency = calculatePercentile(durations, 95);

  // Calculate error rate
  const errorRate = totalRequests > 0 ? errorCount / totalRequests : 0;

  // Determine status
  let status: HealthMetrics['status'] = 'healthy';
  if (errorRate > 0.1 || p95Latency > 500) {
    status = 'degraded';
  }
  if (errorRate > 0.5 || p95Latency > 1000) {
    status = 'unhealthy';
  }

  return {
    status,
    uptime: Math.floor(uptimeSeconds),
    uptimeFormatted: formatUptime(uptimeSeconds),
    p95Latency: Math.round(p95Latency * 100) / 100,
    errorRate: Math.round(errorRate * 10000) / 10000,
    timestamp: new Date().toISOString(),
    requestCount: totalRequests,
  };
};
