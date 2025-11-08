import { INestApplication } from '@nestjs/common';
import { register, collectDefaultMetrics, Counter, Histogram, Gauge } from 'prom-client';

// Enable default metrics collection
collectDefaultMetrics({ register });

// Custom metrics
export const httpRequestCounter = new Counter({
  name: 'guest_http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code', 'service'],
  registers: [register],
});

export const httpRequestDuration = new Histogram({
  name: 'guest_http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code', 'service'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10],
  registers: [register],
});

export const activeConnections = new Gauge({
  name: 'guest_active_connections',
  help: 'Number of active connections',
  labelNames: ['service'],
  registers: [register],
});

export const databaseConnections = new Gauge({
  name: 'guest_database_connections_active',
  help: 'Number of active database connections',
  labelNames: ['service', 'database'],
  registers: [register],
});

export const redisConnections = new Gauge({
  name: 'guest_redis_connections_active',
  help: 'Number of active Redis connections',
  labelNames: ['service'],
  registers: [register],
});

export const guestOperations = new Counter({
  name: 'guest_operations_total',
  help: 'Total number of guest operations',
  labelNames: ['service', 'operation', 'status'],
  registers: [register],
});

export const profileOperations = new Counter({
  name: 'guest_profile_operations_total',
  help: 'Total number of profile operations',
  labelNames: ['service', 'operation', 'status'],
  registers: [register],
});

export const documentOperations = new Counter({
  name: 'guest_document_operations_total',
  help: 'Total number of document operations',
  labelNames: ['service', 'operation', 'status', 'type'],
  registers: [register],
});

export const preferenceOperations = new Counter({
  name: 'guest_preference_operations_total',
  help: 'Total number of preference operations',
  labelNames: ['service', 'operation', 'status', 'category'],
  registers: [register],
});

export const addressOperations = new Counter({
  name: 'guest_address_operations_total',
  help: 'Total number of address operations',
  labelNames: ['service', 'operation', 'status', 'type'],
  registers: [register],
});

export const emergencyContactOperations = new Counter({
  name: 'guest_emergency_contact_operations_total',
  help: 'Total number of emergency contact operations',
  labelNames: ['service', 'operation', 'status'],
  registers: [register],
});

export const loyaltyProgramOperations = new Counter({
  name: 'guest_loyalty_program_operations_total',
  help: 'Total number of loyalty program operations',
  labelNames: ['service', 'operation', 'status', 'tier'],
  registers: [register],
});

export const checkInOperations = new Counter({
  name: 'guest_check_in_operations_total',
  help: 'Total number of check-in operations',
  labelNames: ['service', 'operation', 'status'],
  registers: [register],
});

export const checkOutOperations = new Counter({
  name: 'guest_check_out_operations_total',
  help: 'Total number of check-out operations',
  labelNames: ['service', 'operation', 'status'],
  registers: [register],
});

export const reviewOperations = new Counter({
  name: 'guest_review_operations_total',
  help: 'Total number of review operations',
  labelNames: ['service', 'operation', 'status', 'rating'],
  registers: [register],
});

export const feedbackOperations = new Counter({
  name: 'guest_feedback_operations_total',
  help: 'Total number of feedback operations',
  labelNames: ['service', 'operation', 'status', 'category', 'priority'],
  registers: [register],
});

export const activityOperations = new Counter({
  name: 'guest_activity_operations_total',
  help: 'Total number of activity operations',
  labelNames: ['service', 'operation', 'status', 'type'],
  registers: [register],
});

export const sessionOperations = new Counter({
  name: 'guest_session_operations_total',
  help: 'Total number of session operations',
  labelNames: ['service', 'operation', 'status'],
  registers: [register],
});

export const verificationOperations = new Counter({
  name: 'guest_verification_operations_total',
  help: 'Total number of verification operations',
  labelNames: ['service', 'operation', 'status', 'type'],
  registers: [register],
});

export const kafkaEvents = new Counter({
  name: 'guest_kafka_events_total',
  help: 'Total number of Kafka events',
  labelNames: ['service', 'event_type', 'status'],
  registers: [register],
});

export const activeGuests = new Gauge({
  name: 'guest_active_guests',
  help: 'Number of active guests',
  labelNames: ['service', 'status'],
  registers: [register],
});

export const guestRegistrationTime = new Histogram({
  name: 'guest_registration_time_seconds',
  help: 'Time to complete guest registration',
  labelNames: ['service'],
  buckets: [0.1, 0.5, 1, 2, 5, 10, 30, 60],
  registers: [register],
});

export const guestVerificationTime = new Histogram({
  name: 'guest_verification_time_seconds',
  help: 'Time to complete guest verification',
  labelNames: ['service', 'type'],
  buckets: [0.1, 0.5, 1, 2, 5, 10, 30, 60],
  registers: [register],
});

export const guestProfileCompletion = new Gauge({
  name: 'guest_profile_completion_percentage',
  help: 'Percentage of guest profile completion',
  labelNames: ['service'],
  registers: [register],
});

export const guestDocumentVerification = new Gauge({
  name: 'guest_document_verification_percentage',
  help: 'Percentage of guest document verification',
  labelNames: ['service', 'type'],
  registers: [register],
});

export const guestLoyaltyTierDistribution = new Gauge({
  name: 'guest_loyalty_tier_distribution',
  help: 'Distribution of guest loyalty tiers',
  labelNames: ['service', 'tier'],
  registers: [register],
});

export const guestCheckInRate = new Gauge({
  name: 'guest_check_in_rate',
  help: 'Rate of guest check-ins',
  labelNames: ['service'],
  registers: [register],
});

export const guestCheckOutRate = new Gauge({
  name: 'guest_check_out_rate',
  help: 'Rate of guest check-outs',
  labelNames: ['service'],
  registers: [register],
});

export const guestReviewRating = new Gauge({
  name: 'guest_review_rating_average',
  help: 'Average guest review rating',
  labelNames: ['service'],
  registers: [register],
});

export const guestFeedbackResolutionTime = new Histogram({
  name: 'guest_feedback_resolution_time_seconds',
  help: 'Time to resolve guest feedback',
  labelNames: ['service', 'category', 'priority'],
  buckets: [0.1, 0.5, 1, 2, 5, 10, 30, 60, 300, 600, 1800, 3600],
  registers: [register],
});

export const guestSessionDuration = new Histogram({
  name: 'guest_session_duration_seconds',
  help: 'Duration of guest sessions',
  labelNames: ['service'],
  buckets: [60, 300, 600, 1800, 3600, 7200, 14400, 28800, 86400],
  registers: [register],
});

export const guestActivityFrequency = new Counter({
  name: 'guest_activity_frequency_total',
  help: 'Frequency of guest activities',
  labelNames: ['service', 'activity_type'],
  registers: [register],
});

export const guestDataQuality = new Gauge({
  name: 'guest_data_quality_score',
  help: 'Quality score of guest data',
  labelNames: ['service'],
  registers: [register],
});

export const guestRetentionRate = new Gauge({
  name: 'guest_retention_rate',
  help: 'Guest retention rate',
  labelNames: ['service'],
  registers: [register],
});

export const guestSatisfactionScore = new Gauge({
  name: 'guest_satisfaction_score',
  help: 'Guest satisfaction score',
  labelNames: ['service'],
  registers: [register],
});

export const systemHealth = new Gauge({
  name: 'guest_system_health',
  help: 'System health status',
  labelNames: ['service', 'component'],
  registers: [register],
});

export function setupPrometheus(app: INestApplication): void {
  // Set service label for all metrics
  const serviceName = 'guest-service';
  
  // Update service-specific metrics
  activeConnections.set({ service: serviceName }, 0);
  databaseConnections.set({ service: serviceName, database: 'postgres' }, 0);
  redisConnections.set({ service: serviceName }, 0);
  systemHealth.set({ service: serviceName, component: 'api' }, 1);
  systemHealth.set({ service: serviceName, component: 'database' }, 1);
  systemHealth.set({ service: serviceName, component: 'redis' }, 1);
  systemHealth.set({ service: serviceName, component: 'kafka' }, 1);

  console.log('Prometheus metrics configured for guest-service');
}
