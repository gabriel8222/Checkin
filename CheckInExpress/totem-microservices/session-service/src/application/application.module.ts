/**
 * Application Module
 * Contém os use cases da aplicação
 */
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

// Use Cases
import { CheckInUseCase } from './use-cases/check-in.use-case';
import { CheckOutUseCase } from './use-cases/check-out.use-case';

// Infrastructure
import { WebIntegrationModule } from '../infrastructure/web-integration/web-integration.module';

@Module({
  imports: [ConfigModule, WebIntegrationModule],
  providers: [CheckInUseCase, CheckOutUseCase],
  exports: [CheckInUseCase, CheckOutUseCase],
})
export class ApplicationModule {}


