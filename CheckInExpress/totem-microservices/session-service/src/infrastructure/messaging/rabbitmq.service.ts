import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as amqp from 'amqplib';

@Injectable()
export class RabbitMQService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RabbitMQService.name);
  private connection: any = null;
  private channel: amqp.Channel | null = null;
  private readonly rabbitmqUrl: string;
  private isConnected = false;

  // Exchange names
  public readonly EXCHANGES = {
    SESSION_EVENTS: 'session.events',
    TOTEM_EVENTS: 'totem.events',
  };

  // Queue names
  public readonly QUEUES = {
    SESSION_EVENTS: 'session.events.queue',
  };

  // Routing keys
  public readonly ROUTING_KEYS = {
    SESSION_STARTED: 'session.started',
    SESSION_COMPLETED: 'session.completed',
    SESSION_CANCELLED: 'session.cancelled',
    SESSION_EXPIRED: 'session.expired',
  };

  constructor(private readonly configService: ConfigService) {
    this.rabbitmqUrl = this.configService.get<string>('RABBITMQ_URL', 'amqp://localhost:5672');
  }

  async onModuleInit() {
    await this.connect();
    await this.setupExchangesAndQueues();
  }

  async onModuleDestroy() {
    await this.disconnect();
  }

  private async connect(): Promise<void> {
    try {
      this.connection = await amqp.connect(this.rabbitmqUrl, {
        heartbeat: 60,
      });

      this.channel = await this.connection.createChannel();
      await this.channel.prefetch(10);

      this.connection.on('error', (error) => {
        this.logger.error('RabbitMQ connection error:', error);
        this.isConnected = false;
      });

      this.connection.on('close', () => {
        this.logger.warn('RabbitMQ connection closed');
        this.isConnected = false;
        this.reconnect();
      });

      this.isConnected = true;
      this.logger.log('Connected to RabbitMQ');
    } catch (error) {
      this.logger.error('Failed to connect to RabbitMQ:', error);
      throw error;
    }
  }

  private async reconnect(): Promise<void> {
    if (this.isConnected) return;

    this.logger.log('Attempting to reconnect to RabbitMQ...');
    
    let attempts = 0;
    const maxAttempts = 10;
    const delay = 5000;

    while (attempts < maxAttempts && !this.isConnected) {
      try {
        await new Promise(resolve => setTimeout(resolve, delay));
        await this.connect();
        await this.setupExchangesAndQueues();
        break;
      } catch (error) {
        attempts++;
        this.logger.error(`Reconnection attempt ${attempts} failed:`, error);
      }
    }
  }

  private async disconnect(): Promise<void> {
    try {
      if (this.channel) {
        await this.channel.close();
        this.channel = null;
      }
      
      if (this.connection) {
        await (this.connection as any).close();
        this.connection = null;
      }
      
      this.isConnected = false;
      this.logger.log('Disconnected from RabbitMQ');
    } catch (error) {
      this.logger.error('Error disconnecting from RabbitMQ:', error);
    }
  }

  private async setupExchangesAndQueues(): Promise<void> {
    if (!this.channel) {
      throw new Error('RabbitMQ channel not available');
    }

    try {
      // Create exchanges
      await this.createExchange(this.EXCHANGES.SESSION_EVENTS, { type: 'topic', durable: true });

      // Create queues
      await this.createQueue(this.QUEUES.SESSION_EVENTS, { durable: true });

      // Bind queues to exchanges
      await this.bindQueue(this.QUEUES.SESSION_EVENTS, this.EXCHANGES.SESSION_EVENTS, 'session.*');

      this.logger.log('RabbitMQ exchanges and queues setup completed');
    } catch (error) {
      this.logger.error('Failed to setup exchanges and queues:', error);
      throw error;
    }
  }

  async createExchange(name: string, options: any = {}): Promise<void> {
    if (!this.channel) {
      throw new Error('RabbitMQ channel not available');
    }

    const defaultOptions = {
      type: 'direct',
      durable: true,
      autoDelete: false,
      ...options,
    };

    await this.channel.assertExchange(name, defaultOptions.type, defaultOptions);
    this.logger.debug(`Exchange created: ${name}`);
  }

  async createQueue(name: string, options: any = {}): Promise<amqp.Replies.AssertQueue> {
    if (!this.channel) {
      throw new Error('RabbitMQ channel not available');
    }

    const defaultOptions = {
      durable: true,
      exclusive: false,
      autoDelete: false,
      ...options,
    };

    const result = await this.channel.assertQueue(name, defaultOptions);
    this.logger.debug(`Queue created: ${name}`);
    return result;
  }

  async bindQueue(queueName: string, exchangeName: string, routingKey: string): Promise<void> {
    if (!this.channel) {
      throw new Error('RabbitMQ channel not available');
    }

    await this.channel.bindQueue(queueName, exchangeName, routingKey);
    this.logger.debug(`Queue bound: ${queueName} → ${exchangeName} (${routingKey})`);
  }

  async publish(exchange: string, routingKey: string, message: any, options: any = {}): Promise<boolean> {
    if (!this.channel) {
      throw new Error('RabbitMQ channel not available');
    }

    try {
      const messageBuffer = Buffer.from(JSON.stringify(message));
      
      const defaultOptions = {
        persistent: true,
        ...options,
      };

      const result = this.channel.publish(
        exchange,
        routingKey,
        messageBuffer,
        defaultOptions,
      );

      this.logger.debug(`Message published: ${exchange}/${routingKey}`);
      return result;
    } catch (error) {
      this.logger.error(`Failed to publish message to ${exchange}/${routingKey}:`, error);
      throw error;
    }
  }

  isHealthy(): boolean {
    return this.isConnected && this.connection !== null && this.channel !== null;
  }
}
