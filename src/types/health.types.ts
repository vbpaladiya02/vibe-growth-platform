export interface HealthMetrics {
  status: 'healthy' | 'degraded' | 'unhealthy';
  uptime: number;
  uptimeFormatted: string;
  p95Latency: number;
  errorRate: number;
  timestamp: string;
  requestCount: number;
}

export interface RequestLog {
  timestamp: number;
  duration: number;
  success: boolean;
}
