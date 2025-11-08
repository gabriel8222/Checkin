import { Module } from '@nestjs/common';
import { ConsumptionsController } from './controllers/consumptions.controller';
import { ConsumptionsService } from './services/consumptions.service';
import { DatabaseModule } from '../../database/database.module';
import { EventsModule } from '../../events/events.module';

@Module({
  imports: [DatabaseModule, EventsModule],
  controllers: [ConsumptionsController],
  providers: [ConsumptionsService],
  exports: [ConsumptionsService],
})
export class ConsumptionsModule {}



