import { Module } from '@nestjs/common';
import { RabbitMQService } from './rabbitmq.service';
import { EventPublisherService } from './event-publisher.service';

@Module({
  providers: [
    RabbitMQService,
    EventPublisherService,
  ],
  exports: [
    RabbitMQService,
    EventPublisherService,
  ],
})
export class MessagingModule {}
