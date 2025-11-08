import { Module } from '@nestjs/common';
import { TotemController } from './totem.controller';
import { TotemService } from './totem.service';
import { BookingsModule } from '../bookings/bookings.module';
import { GuestsModule } from '../guests/guests.module';
import { DatabaseModule } from '../../database/database.module';

@Module({
  imports: [DatabaseModule, BookingsModule, GuestsModule],
  controllers: [TotemController],
  providers: [TotemService],
  exports: [TotemService],
})
export class TotemModule {}
