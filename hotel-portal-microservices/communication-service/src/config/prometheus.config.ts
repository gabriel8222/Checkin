import { INestApplication } from '@nestjs/common';
import { register, collectDefaultMetrics, Counter, Histogram, Gauge } from 'prom-client';

// Enable default metrics collection
collectDefaultMetrics({ register });

// Custom metrics
export const httpRequestCounter = new Counter({
  name: 'communication_http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code', 'service'],
  registers: [register],
});

export const httpRequestDuration = new Histogram({
  name: 'communication_http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code', 'service'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10],
  registers: [register],
});

export const activeConnections = new Gauge({
  name: 'communication_active_connections',
  help: 'Number of active connections',
  labelNames: ['service'],
  registers: [register],
});

export const databaseConnections = new Gauge({
  name: 'communication_database_connections_active',
  help: 'Number of active database connections',
  labelNames: ['service', 'database'],
  registers: [register],
});

export const redisConnections = new Gauge({
  name: 'communication_redis_connections_active',
  help: 'Number of active Redis connections',
  labelNames: ['service'],
  registers: [register],
});

export const ticketOperations = new Counter({
  name: 'communication_ticket_operations_total',
  help: 'Total number of ticket operations',
  labelNames: ['service', 'operation', 'status', 'category', 'priority'],
  registers: [register],
});

export const messageOperations = new Counter({
  name: 'communication_message_operations_total',
  help: 'Total number of message operations',
  labelNames: ['service', 'operation', 'status', 'channel', 'message_type'],
  registers: [register],
});

export const notificationOperations = new Counter({
  name: 'communication_notification_operations_total',
  help: 'Total number of notification operations',
  labelNames: ['service', 'operation', 'status', 'type'],
  registers: [register],
});

export const channelOperations = new Counter({
  name: 'communication_channel_operations_total',
  help: 'Total number of channel operations',
  labelNames: ['service', 'operation', 'status', 'channel'],
  registers: [register],
});

export const templateOperations = new Counter({
  name: 'communication_template_operations_total',
  help: 'Total number of template operations',
  labelNames: ['service', 'operation', 'status'],
  registers: [register],
});

export const kafkaEvents = new Counter({
  name: 'communication_kafka_events_total',
  help: 'Total number of Kafka events',
  labelNames: ['service', 'event_type', 'status'],
  registers: [register],
});

export const activeTickets = new Gauge({
  name: 'communication_active_tickets',
  help: 'Number of active tickets',
  labelNames: ['service', 'status', 'category', 'priority'],
  registers: [register],
});

export const messageResponseTime = new Histogram({
  name: 'communication_message_response_time_seconds',
  help: 'Time to respond to messages',
  labelNames: ['service', 'channel', 'message_type'],
  buckets: [0.1, 0.5, 1, 2, 5, 10, 30, 60],
  registers: [register],
});

export function setupPrometheus(app: INestApplication): void {
  // Set service label for all metrics
  const serviceName = 'communication-service';
  
  // Update service-specific metrics
  activeConnections.set({ service: serviceName }, 0);
  databaseConnections.set({ service: serviceName, database: 'postgres' }, 0);
  redisConnections.set({ service: serviceName }, 0);

  console.log('Prometheus metrics configured for communication-service');
}
