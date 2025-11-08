import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { ThrottlerModule } from '@nestjs/throttler';

// Controllers
import { FacialController } from './facial.controller';
import { HealthController } from './health.controller';

// Domain modules
import { FacialModule } from '../../domain/facial.module';

@Module({
  imports: [
    CqrsModule,
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 1 minute
        limit: 50, // 50 requests per minute (facial processing is resource intensive)
      },
    ]),
    FacialModule, // Importa serviços de domínio
  ],
  controllers: [
    FacialController,
    HealthController,
  ],
  providers: [],
  exports: [],
})
export class ControllersModule {}
