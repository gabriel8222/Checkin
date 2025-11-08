import { Injectable } from '@nestjs/common';
import { register, Counter, Histogram, Gauge, collectDefaultMetrics } from 'prom-client';

@Injectable()
export class MetricsService {
  private readonly httpRequestDuration: Histogram<string>;
  private readonly httpRequestTotal: Counter<string>;
  private readonly httpRequestErrors: Counter<string>;
  private readonly businessEventsTotal: Counter<string>;
  private readonly securityEventsTotal: Counter<string>;
  private readonly activeConnections: Gauge<string>;
  private readonly databaseConnections: Gauge<string>;
  private readonly kafkaMessagesTotal: Counter<string>;
  private readonly kafkaMessageErrors: Counter<string>;

  constructor() {
    // Coletar métricas padrão do Node.js
    collectDefaultMetrics({ register });

    // Duração das requisições HTTP
    this.httpRequestDuration = new Histogram({
      name: 'http_request_duration_seconds',
      help: 'Duration of HTTP requests in seconds',
      labelNames: ['method', 'route', 'status_code', 'service'],
      buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10],
    });

    // Total de requisições HTTP
    this.httpRequestTotal = new Counter({
      name: 'http_requests_total',
      help: 'Total number of HTTP requests',
      labelNames: ['method', 'route', 'status_code', 'service'],
    });

    // Erros de requisições HTTP
    this.httpRequestErrors = new Counter({
      name: 'http_request_errors_total',
      help: 'Total number of HTTP request errors',
      labelNames: ['method', 'route', 'error_type', 'service'],
    });

    // Eventos de negócio
    this.businessEventsTotal = new Counter({
      name: 'business_events_total',
      help: 'Total number of business events',
      labelNames: ['event_type', 'service'],
    });

    // Eventos de segurança
    this.securityEventsTotal = new Counter({
      name: 'security_events_total',
      help: 'Total number of security events',
      labelNames: ['event_type', 'severity', 'service'],
    });

    // Conexões ativas
    this.activeConnections = new Gauge({
      name: 'active_connections',
      help: 'Number of active connections',
      labelNames: ['service'],
    });

    // Conexões de banco de dados
    this.databaseConnections = new Gauge({
      name: 'database_connections',
      help: 'Number of database connections',
      labelNames: ['service', 'status'],
    });

    // Mensagens Kafka
    this.kafkaMessagesTotal = new Counter({
      name: 'kafka_messages_total',
      help: 'Total number of Kafka messages processed',
      labelNames: ['topic', 'action', 'service'],
    });

    // Erros de mensagens Kafka
    this.kafkaMessageErrors = new Counter({
      name: 'kafka_message_errors_total',
      help: 'Total number of Kafka message errors',
      labelNames: ['topic', 'error_type', 'service'],
    });

    // Registrar métricas
    register.registerMetric(this.httpRequestDuration);
    register.registerMetric(this.httpRequestTotal);
    register.registerMetric(this.httpRequestErrors);
    register.registerMetric(this.businessEventsTotal);
    register.registerMetric(this.securityEventsTotal);
    register.registerMetric(this.activeConnections);
    register.registerMetric(this.databaseConnections);
    register.registerMetric(this.kafkaMessagesTotal);
    register.registerMetric(this.kafkaMessageErrors);
  }

  // Métricas HTTP
  recordHttpRequest(method: string, route: string, statusCode: number, duration: number) {
    const labels = {
      method,
      route,
      status_code: statusCode.toString(),
      service: 'auth-service',
    };

    this.httpRequestDuration.observe(labels, duration / 1000);
    this.httpRequestTotal.inc(labels);
  }

  recordHttpError(method: string, route: string, errorType: string) {
    this.httpRequestErrors.inc({
      method,
      route,
      error_type: errorType,
      service: 'auth-service',
    });
  }

  // Métricas de negócio
  recordBusinessEvent(eventType: string) {
    this.businessEventsTotal.inc({
      event_type: eventType,
      service: 'auth-service',
    });
  }

  // Métricas de segurança
  recordSecurityEvent(eventType: string, severity: 'low' | 'medium' | 'high' | 'critical') {
    this.securityEventsTotal.inc({
      event_type: eventType,
      severity,
      service: 'auth-service',
    });
  }

  // Métricas de conexões
  setActiveConnections(count: number) {
    this.activeConnections.set({ service: 'auth-service' }, count);
  }

  setDatabaseConnections(count: number, status: 'active' | 'idle' | 'error') {
    this.databaseConnections.set({ service: 'auth-service', status }, count);
  }

  // Métricas Kafka
  recordKafkaMessage(topic: string, action: 'produced' | 'consumed') {
    this.kafkaMessagesTotal.inc({
      topic,
      action,
      service: 'auth-service',
    });
  }

  recordKafkaError(topic: string, errorType: string) {
    this.kafkaMessageErrors.inc({
      topic,
      error_type: errorType,
      service: 'auth-service',
    });
  }

  // Obter métricas em formato Prometheus
  async getMetrics(): Promise<string> {
    return register.metrics();
  }

  // Limpar métricas (útil para testes)
  clearMetrics() {
    register.clear();
  }
}
