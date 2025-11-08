import { Injectable, Logger } from '@nestjs/common';
import { RabbitMQService } from './rabbitmq.service';
import { DomainEvent } from '../../domain/entities/base.entity';

export interface SessionEventPayload {
  eventId: string;
  eventName: string;
  sessionId: string;
  totemId: string;
  occurredAt: string;
  payload: any;
}

@Injectable()
export class EventPublisherService {
  private readonly logger = new Logger(EventPublisherService.name);

  constructor(private readonly rabbitmq: RabbitMQService) {}

  /**
   * Publishes a domain event to RabbitMQ
   */
  async publishDomainEvent(event: DomainEvent): Promise<void> {
    try {
      const eventPayload: SessionEventPayload = {
        eventId: this.generateEventId(),
        eventName: event.eventName,
        sessionId: event.aggregateId,
        totemId: event.payload.totemId || 'UNKNOWN',
        occurredAt: event.occurredAt.toISOString(),
        payload: event.payload,
      };

      const routingKey = this.getRoutingKeyForEvent(event.eventName);
      const exchange = this.getExchangeForEvent(event.eventName);

      await this.rabbitmq.publish(exchange, routingKey, eventPayload, {
        persistent: true,
        headers: {
          eventType: event.eventName,
          source: 'session-service',
          version: '1.0',
        },
      });

      this.logger.log(`Domain event published: ${event.eventName} (${event.aggregateId})`);
    } catch (error) {
      this.logger.error(`Failed to publish domain event ${event.eventName}:`, error);
      throw error;
    }
  }

  /**
   * Publishes session started event
   */
  async publishSessionStarted(sessionId: string, totemId: string, operationType: string): Promise<void> {
    const event: SessionEventPayload = {
      eventId: this.generateEventId(),
      eventName: 'session.started',
      sessionId,
      totemId,
      occurredAt: new Date().toISOString(),
      payload: {
        operationType,
        totemId,
      },
    };

    await this.rabbitmq.publish(
      this.rabbitmq.EXCHANGES.SESSION_EVENTS,
      this.rabbitmq.ROUTING_KEYS.SESSION_STARTED,
      event,
    );
  }

  /**
   * Publishes session completed event
   */
  async publishSessionCompleted(
    sessionId: string,
    totemId: string,
    operationType: string,
    reservationCode?: string,
  ): Promise<void> {
    const event: SessionEventPayload = {
      eventId: this.generateEventId(),
      eventName: 'session.completed',
      sessionId,
      totemId,
      occurredAt: new Date().toISOString(),
      payload: {
        operationType,
        reservationCode,
        completedAt: new Date().toISOString(),
      },
    };

    await this.rabbitmq.publish(
      this.rabbitmq.EXCHANGES.SESSION_EVENTS,
      this.rabbitmq.ROUTING_KEYS.SESSION_COMPLETED,
      event,
    );
  }

  /**
   * Publishes session cancelled event
   */
  async publishSessionCancelled(sessionId: string, totemId: string): Promise<void> {
    const event: SessionEventPayload = {
      eventId: this.generateEventId(),
      eventName: 'session.cancelled',
      sessionId,
      totemId,
      occurredAt: new Date().toISOString(),
      payload: {
        cancelledAt: new Date().toISOString(),
      },
    };

    await this.rabbitmq.publish(
      this.rabbitmq.EXCHANGES.SESSION_EVENTS,
      this.rabbitmq.ROUTING_KEYS.SESSION_CANCELLED,
      event,
    );
  }

  /**
   * Publishes session expired event
   */
  async publishSessionExpired(sessionId: string, totemId: string): Promise<void> {
    const event: SessionEventPayload = {
      eventId: this.generateEventId(),
      eventName: 'session.expired',
      sessionId,
      totemId,
      occurredAt: new Date().toISOString(),
      payload: {
        expiredAt: new Date().toISOString(),
      },
    };

    await this.rabbitmq.publish(
      this.rabbitmq.EXCHANGES.SESSION_EVENTS,
      this.rabbitmq.ROUTING_KEYS.SESSION_EXPIRED,
      event,
    );
  }

  /**
   * Gets the appropriate routing key for an event
   */
  private getRoutingKeyForEvent(eventName: string): string {
    const routingKeyMap: Record<string, string> = {
      'session.started': this.rabbitmq.ROUTING_KEYS.SESSION_STARTED,
      'session.completed': this.rabbitmq.ROUTING_KEYS.SESSION_COMPLETED,
      'session.checkin.completed': this.rabbitmq.ROUTING_KEYS.SESSION_COMPLETED,
      'session.checkout.completed': this.rabbitmq.ROUTING_KEYS.SESSION_COMPLETED,
      'session.cancelled': this.rabbitmq.ROUTING_KEYS.SESSION_CANCELLED,
      'session.expired': this.rabbitmq.ROUTING_KEYS.SESSION_EXPIRED,
    };

    return routingKeyMap[eventName] || eventName;
  }

  /**
   * Gets the appropriate exchange for an event
   */
  private getExchangeForEvent(eventName: string): string {
    if (eventName.startsWith('session.')) {
      return this.rabbitmq.EXCHANGES.SESSION_EVENTS;
    }
    
    return this.rabbitmq.EXCHANGES.SESSION_EVENTS;
  }

  /**
   * Generates a unique event ID
   */
  private generateEventId(): string {
    return `EVENT_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
