import { Module } from '@nestjs/common';
import { HotelPortalController } from './hotel-portal.controller';
import { UsersModule } from '../users/users.module';
import { HotelsModule } from '../hotels/hotels.module';
import { DashboardModule } from '../dashboard/dashboard.module';
import { DatabaseModule } from '../../database/database.module';

@Module({
  imports: [DatabaseModule, UsersModule, HotelsModule, DashboardModule],
  controllers: [HotelPortalController],
  providers: [],
  exports: [],
})
export class HotelPortalModule {}





