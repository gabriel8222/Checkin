import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../database/redis.service';
import { v4 as uuidv4 } from 'uuid';

export interface IEventEnvelope {
  version: string;
  type: string;
  timestamp: string;
  traceId: string;
  data: any;
  meta: {
    source: string;
    correlationId: string;
    attempt: number;
  };
}

@Injectable()
export class RedisEventsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisEventsService.name);
  private isConnected = false;

  constructor(
    private readonly configService: ConfigService,
    private readonly redisService: RedisService,
  ) {}

  async onModuleInit() {
    try {
      this.logger.log('Initializing Redis Events Service...');
      this.isConnected = true;
      this.logger.log('Redis Events Service initialized successfully');
    } catch (error) {
      this.logger.error('Failed to initialize Redis Events Service:', error);
      // Don't throw error to allow service to continue without events
    }
  }

  async onModuleDestroy() {
    try {
      this.logger.log('Disconnecting Redis Events Service...');
      this.isConnected = false;
      this.logger.log('Redis Events Service disconnected');
    } catch (error) {
      this.logger.error('Error disconnecting Redis Events Service:', error);
    }
  }

  async publishEvent(topic: string, event: IEventEnvelope): Promise<void> {
    if (!this.isConnected) {
      this.logger.warn('Redis Events Service not connected, skipping event publish');
      return;
    }

    try {
      const message = JSON.stringify(event);
      await this.redisService.publish(topic, message);
      this.logger.debug(`Event published to topic ${topic}:`, event.type);
    } catch (error) {
      this.logger.error(`Failed to publish event to topic ${topic}:`, error);
    }
  }

  async subscribeToTopic(topic: string, handler: (event: IEventEnvelope) => Promise<void>): Promise<void> {
    if (!this.isConnected) {
      this.logger.warn('Redis Events Service not connected, skipping subscription');
      return;
    }

    try {
      await this.redisService.subscribe(topic, async (message: string) => {
        try {
          const event: IEventEnvelope = JSON.parse(message);
          await handler(event);
        } catch (error) {
          this.logger.error(`Error processing event from topic ${topic}:`, error);
        }
      });
      this.logger.log(`Subscribed to topic: ${topic}`);
    } catch (error) {
      this.logger.error(`Failed to subscribe to topic ${topic}:`, error);
    }
  }

  createEventEnvelope(type: string, data: any, source: string = 'booking-service'): IEventEnvelope {
    return {
      version: '1.0',
      type,
      timestamp: new Date().toISOString(),
      traceId: uuidv4(),
      data,
      meta: {
        source,
        correlationId: uuidv4(),
        attempt: 1,
      },
    };
  }

  // Event publishing methods
  async publishBookingCreated(bookingData: any): Promise<void> {
    const event = this.createEventEnvelope('booking.created', bookingData);
    await this.publishEvent('booking-events', event);
  }

  async publishBookingUpdated(bookingData: any): Promise<void> {
    const event = this.createEventEnvelope('booking.updated', bookingData);
    await this.publishEvent('booking-events', event);
  }

  async publishBookingCancelled(bookingData: any): Promise<void> {
    const event = this.createEventEnvelope('booking.cancelled', bookingData);
    await this.publishEvent('booking-events', event);
  }

  async publishGuestCreated(guestData: any): Promise<void> {
    const event = this.createEventEnvelope('guest.created', guestData);
    await this.publishEvent('guest-events', event);
  }

  async publishGuestUpdated(guestData: any): Promise<void> {
    const event = this.createEventEnvelope('guest.updated', guestData);
    await this.publishEvent('guest-events', event);
  }
}



