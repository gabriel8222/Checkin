import { INestApplication } from '@nestjs/common';
import { register, collectDefaultMetrics, Counter, Histogram, Gauge } from 'prom-client';

// Enable default metrics collection
collectDefaultMetrics({ register });

// Custom metrics
export const httpRequestCounter = new Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code', 'service'],
  registers: [register],
});

export const httpRequestDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code', 'service'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10],
  registers: [register],
});

export const activeConnections = new Gauge({
  name: 'active_connections',
  help: 'Number of active connections',
  labelNames: ['service'],
  registers: [register],
});

export const databaseConnections = new Gauge({
  name: 'database_connections_active',
  help: 'Number of active database connections',
  labelNames: ['service', 'database'],
  registers: [register],
});

export const redisConnections = new Gauge({
  name: 'redis_connections_active',
  help: 'Number of active Redis connections',
  labelNames: ['service'],
  registers: [register],
});

export const authAttempts = new Counter({
  name: 'auth_attempts_total',
  help: 'Total number of authentication attempts',
  labelNames: ['service', 'result'],
  registers: [register],
});

export const tokenValidations = new Counter({
  name: 'token_validations_total',
  help: 'Total number of token validations',
  labelNames: ['service', 'result'],
  registers: [register],
});

export function setupPrometheus(app: INestApplication): void {
  // Set service label for all metrics
  const serviceName = 'auth-service';
  
  // Update service-specific metrics
  activeConnections.set({ service: serviceName }, 0);
  databaseConnections.set({ service: serviceName, database: 'postgres' }, 0);
  redisConnections.set({ service: serviceName }, 0);

  console.log('Prometheus metrics configured for auth-service');
}
