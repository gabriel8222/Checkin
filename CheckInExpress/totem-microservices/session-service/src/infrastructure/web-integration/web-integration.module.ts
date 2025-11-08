/**
 * Web Integration Module
 */
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { WebIntegrationService } from './web-integration.service';

@Module({
  imports: [ConfigModule],
  providers: [WebIntegrationService],
  exports: [WebIntegrationService],
})
export class WebIntegrationModule {}


