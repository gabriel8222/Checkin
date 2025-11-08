import { INestApplication } from '@nestjs/common';
import { register, collectDefaultMetrics, Counter, Histogram, Gauge } from 'prom-client';

// Enable default metrics collection
collectDefaultMetrics({ register });

// Custom metrics
export const httpRequestCounter = new Counter({
  name: 'consumption_http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code', 'service'],
  registers: [register],
});

export const httpRequestDuration = new Histogram({
  name: 'consumption_http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code', 'service'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10],
  registers: [register],
});

export const activeConnections = new Gauge({
  name: 'consumption_active_connections',
  help: 'Number of active connections',
  labelNames: ['service'],
  registers: [register],
});

export const databaseConnections = new Gauge({
  name: 'consumption_database_connections_active',
  help: 'Number of active database connections',
  labelNames: ['service', 'database'],
  registers: [register],
});

export const redisConnections = new Gauge({
  name: 'consumption_redis_connections_active',
  help: 'Number of active Redis connections',
  labelNames: ['service'],
  registers: [register],
});

export const consumptionOperations = new Counter({
  name: 'consumption_operations_total',
  help: 'Total number of consumption operations',
  labelNames: ['service', 'operation', 'status', 'category'],
  registers: [register],
});

export const consumptionAmounts = new Histogram({
  name: 'consumption_amounts',
  help: 'Consumption amounts distribution',
  labelNames: ['service', 'category', 'currency'],
  buckets: [1, 5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000],
  registers: [register],
});

export const categoryOperations = new Counter({
  name: 'consumption_category_operations_total',
  help: 'Total number of category operations',
  labelNames: ['service', 'operation', 'status'],
  registers: [register],
});

export const itemOperations = new Counter({
  name: 'consumption_item_operations_total',
  help: 'Total number of item operations',
  labelNames: ['service', 'operation', 'status'],
  registers: [register],
});

export const reportOperations = new Counter({
  name: 'consumption_report_operations_total',
  help: 'Total number of report operations',
  labelNames: ['service', 'operation', 'status', 'report_type'],
  registers: [register],
});

export const kafkaEvents = new Counter({
  name: 'consumption_kafka_events_total',
  help: 'Total number of Kafka events',
  labelNames: ['service', 'event_type', 'status'],
  registers: [register],
});

export function setupPrometheus(app: INestApplication): void {
  // Set service label for all metrics
  const serviceName = 'consumption-service';
  
  // Update service-specific metrics
  activeConnections.set({ service: serviceName }, 0);
  databaseConnections.set({ service: serviceName, database: 'postgres' }, 0);
  redisConnections.set({ service: serviceName }, 0);

  console.log('Prometheus metrics configured for consumption-service');
}
