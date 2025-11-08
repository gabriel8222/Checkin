import { Module } from '@nestjs/common';
import { EventsService } from './events.service';
import { KafkaService } from './kafka.service';

@Module({
  providers: [EventsService, KafkaService],
  exports: [EventsService, KafkaService],
})
export class EventsModule {}
