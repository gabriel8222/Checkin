import { INestApplication } from '@nestjs/common';
import { register, collectDefaultMetrics, Counter, Histogram, Gauge } from 'prom-client';

// Enable default metrics collection
collectDefaultMetrics({ register });

// Custom metrics
export const httpRequestCounter = new Counter({
  name: 'booking_http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code', 'service'],
  registers: [register],
});

export const httpRequestDuration = new Histogram({
  name: 'booking_http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code', 'service'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10],
  registers: [register],
});

export const activeConnections = new Gauge({
  name: 'booking_active_connections',
  help: 'Number of active connections',
  labelNames: ['service'],
  registers: [register],
});

export const databaseConnections = new Gauge({
  name: 'booking_database_connections_active',
  help: 'Number of active database connections',
  labelNames: ['service', 'database'],
  registers: [register],
});

export const redisConnections = new Gauge({
  name: 'booking_redis_connections_active',
  help: 'Number of active Redis connections',
  labelNames: ['service'],
  registers: [register],
});

export const bookingOperations = new Counter({
  name: 'booking_operations_total',
  help: 'Total number of booking operations',
  labelNames: ['service', 'operation', 'status'],
  registers: [register],
});

export const roomAvailability = new Gauge({
  name: 'room_availability',
  help: 'Room availability status',
  labelNames: ['service', 'hotel_id', 'room_id'],
  registers: [register],
});

export const kafkaEvents = new Counter({
  name: 'booking_kafka_events_total',
  help: 'Total number of Kafka events',
  labelNames: ['service', 'event_type', 'status'],
  registers: [register],
});

export function setupPrometheus(app: INestApplication): void {
  // Set service label for all metrics
  const serviceName = 'booking-service';
  
  // Update service-specific metrics
  activeConnections.set({ service: serviceName }, 0);
  databaseConnections.set({ service: serviceName, database: 'postgres' }, 0);
  redisConnections.set({ service: serviceName }, 0);

  console.log('Prometheus metrics configured for booking-service');
}
