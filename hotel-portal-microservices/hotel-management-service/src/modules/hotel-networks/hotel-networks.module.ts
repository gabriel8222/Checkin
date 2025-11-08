import { Module } from '@nestjs/common';
import { HotelNetworksController } from './hotel-networks.controller';
import { HotelNetworksService } from './hotel-networks.service';
import { DatabaseModule } from '../../database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [HotelNetworksController],
  providers: [HotelNetworksService],
  exports: [HotelNetworksService],
})
export class HotelNetworksModule {}


