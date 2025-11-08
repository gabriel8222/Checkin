import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { FinancialController } from './financial.controller';
import { FinancialService } from './financial.service';
import { BookingIntegrationService } from './booking-integration.service';
import { DatabaseModule } from '../../database/database.module';

@Module({
  imports: [DatabaseModule, HttpModule],
  controllers: [FinancialController],
  providers: [FinancialService, BookingIntegrationService],
  exports: [FinancialService],
})
export class FinancialModule {}
