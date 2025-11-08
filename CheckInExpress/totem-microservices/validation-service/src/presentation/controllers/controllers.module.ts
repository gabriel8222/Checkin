import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { ThrottlerModule } from '@nestjs/throttler';

// Controllers
import { ValidationController } from './validation.controller';
import { HealthController } from './health.controller';

// Services (if needed)
// import { ValidationService } from '../../domain/services/validation.service';

@Module({
  imports: [
    CqrsModule,
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 1 minute
        limit: 100, // 100 requests per minute
      },
    ]),
  ],
  controllers: [
    ValidationController,
    HealthController,
  ],
  providers: [
    // ValidationService,
  ],
  exports: [],
})
export class ControllersModule {}
