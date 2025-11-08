import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Kafka, Producer, Consumer, EachMessagePayload } from 'kafkajs';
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
export class KafkaService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(KafkaService.name);
  private kafka: Kafka | null = null;
  private producer: Producer | null = null;
  private consumer: Consumer | null = null;
  private readonly serviceName = 'consumption-service';

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    try {
      const kafkaBroker = this.configService.get<string>('KAFKA_BROKER') || 'localhost:9092';
      
      this.kafka = new Kafka({
        clientId: this.serviceName,
        brokers: [kafkaBroker],
        retry: {
          initialRetryTime: 100,
          retries: 8,
        },
      });

      this.producer = this.kafka.producer();
      this.consumer = this.kafka.consumer({ groupId: `${this.serviceName}-group` });

      await this.producer.connect();
      await this.consumer.connect();

      this.logger.log('Kafka connected successfully');
    } catch (error) {
      this.logger.warn('Kafka not available, continuing without Kafka:', error.message);
      // Não falha o serviço se Kafka não estiver disponível
      this.kafka = null;
      this.producer = null;
      this.consumer = null;
    }
  }

  async onModuleDestroy() {
    try {
      if (this.producer) {
        await this.producer.disconnect();
      }
      if (this.consumer) {
        await this.consumer.disconnect();
      }
      this.logger.log('Kafka disconnected');
    } catch (error) {
      this.logger.error('Error disconnecting from Kafka:', error);
    }
  }

  async publishEvent(topic: string, eventType: string, data: any, traceId?: string): Promise<void> {
    if (!this.producer) {
      this.logger.warn(`Kafka not available, skipping event: ${eventType} to topic ${topic}`);
      return;
    }

    try {
      const envelope: IEventEnvelope = {
        version: '1.0',
        type: eventType,
        timestamp: new Date().toISOString(),
        traceId: traceId || uuidv4(),
        data,
        meta: {
          source: this.serviceName,
          correlationId: uuidv4(),
          attempt: 1,
        },
      };

      await this.producer.send({
        topic,
        messages: [
          {
            key: data.id || data.consumptionId || data.bookingId || uuidv4(),
            value: JSON.stringify(envelope),
            headers: {
              'content-type': 'application/json',
              'event-type': eventType,
              'trace-id': envelope.traceId,
            },
          },
        ],
      });

      this.logger.log(`Event published: ${eventType} to topic ${topic}`);
    } catch (error) {
      this.logger.error(`Failed to publish event ${eventType} to topic ${topic}:`, error);
      throw error;
    }
  }

  async subscribeToTopic(topic: string, handler: (payload: EachMessagePayload) => Promise<void>): Promise<void> {
    if (!this.consumer) {
      this.logger.warn(`Kafka not available, skipping subscription to topic: ${topic}`);
      return;
    }

    try {
      await this.consumer.subscribe({ topic, fromBeginning: false });
      
      await this.consumer.run({
        eachMessage: async (payload) => {
          try {
            this.logger.debug(`Received message from topic ${topic}`);
            await handler(payload);
          } catch (error) {
            this.logger.error(`Error processing message from topic ${topic}:`, error);
            // Implement retry logic or dead letter queue here
          }
        },
      });

      this.logger.log(`Subscribed to topic: ${topic}`);
    } catch (error) {
      this.logger.error(`Failed to subscribe to topic ${topic}:`, error);
      throw error;
    }
  }

  async createTopics(topics: string[]): Promise<void> {
    if (!this.kafka) {
      this.logger.warn(`Kafka not available, skipping topic creation: ${topics.join(', ')}`);
      return;
    }

    try {
      const admin = this.kafka.admin();
      await admin.connect();

      const existingTopics = await admin.listTopics();
      const topicsToCreate = topics.filter(topic => !existingTopics.includes(topic));

      if (topicsToCreate.length > 0) {
        await admin.createTopics({
          topics: topicsToCreate.map(topic => ({
            topic,
            numPartitions: 3,
            replicationFactor: 1,
          })),
        });
        this.logger.log(`Created topics: ${topicsToCreate.join(', ')}`);
      }

      await admin.disconnect();
    } catch (error) {
      this.logger.error('Failed to create topics:', error);
      throw error;
    }
  }

  getProducer(): Producer | null {
    return this.producer;
  }

  getConsumer(): Consumer | null {
    return this.consumer;
  }
}
