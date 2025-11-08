/**
 * Presentation Module
 * Contém os controllers da aplicação
 */
import { Module } from '@nestjs/common';
import { TotemController } from './controllers/totem.controller';
import { ApplicationModule } from '../application/application.module';
import { WebIntegrationModule } from '../infrastructure/web-integration/web-integration.module';

@Module({
  imports: [ApplicationModule, WebIntegrationModule],
  controllers: [TotemController],
})
export class PresentationModule {}


