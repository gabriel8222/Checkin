import { INestApplication } from '@nestjs/common';
import { register, collectDefaultMetrics, Counter, Histogram, Gauge } from 'prom-client';

// Enable default metrics collection
collectDefaultMetrics({ register });

// Custom metrics
export const httpRequestCounter = new Counter({
  name: 'gateway_http_requests_total',
  help: 'Total number of HTTP requests through gateway',
  labelNames: ['method', 'route', 'status_code', 'service'],
  registers: [register],
});

export const httpRequestDuration = new Histogram({
  name: 'gateway_http_request_duration_seconds',
  help: 'Duration of HTTP requests through gateway in seconds',
  labelNames: ['method', 'route', 'status_code', 'service'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10],
  registers: [register],
});

export const activeConnections = new Gauge({
  name: 'gateway_active_connections',
  help: 'Number of active connections to gateway',
  labelNames: ['service'],
  registers: [register],
});

export const serviceHealth = new Gauge({
  name: 'gateway_service_health',
  help: 'Health status of backend services',
  labelNames: ['service'],
  registers: [register],
});

export const proxyErrors = new Counter({
  name: 'gateway_proxy_errors_total',
  help: 'Total number of proxy errors',
  labelNames: ['service', 'error_type'],
  registers: [register],
});

export function setupPrometheus(app: INestApplication): void {
  // Set service label for all metrics
  const serviceName = 'api-gateway';
  
  // Update service-specific metrics
  activeConnections.set({ service: serviceName }, 0);
  serviceHealth.set({ service: 'auth' }, 0);
  serviceHealth.set({ service: 'booking' }, 0);
  serviceHealth.set({ service: 'guest' }, 0);
  serviceHealth.set({ service: 'payment' }, 0);
  serviceHealth.set({ service: 'notification' }, 0);

  console.log('Prometheus metrics configured for api-gateway');
}
