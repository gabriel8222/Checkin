import { Module } from '@nestjs/common';
import { EventsService } from './events.service';
import { RedisEventsService } from './redis-events.service';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [DatabaseModule],
  providers: [EventsService, RedisEventsService],
  exports: [EventsService, RedisEventsService],
})
export class EventsModule {}
