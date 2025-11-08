/**
 * Mobile App Integration Module
 */
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MobileAppIntegrationService } from './mobile-app-integration.service';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [ConfigModule, DatabaseModule],
  providers: [MobileAppIntegrationService],
  exports: [MobileAppIntegrationService],
})
export class MobileAppIntegrationModule {}


