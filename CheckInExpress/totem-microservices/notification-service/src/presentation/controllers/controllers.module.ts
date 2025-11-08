import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { ThrottlerModule } from '@nestjs/throttler';

// Controllers
import { NotificationController } from './notification.controller';
import { HealthController } from './health.controller';

@Module({
  imports: [
    CqrsModule,
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 1 minute
        limit: 200, // 200 requests per minute
      },
    ]),
  ],
  controllers: [
    NotificationController,
    HealthController,
  ],
  providers: [],
  exports: [],
})
export class ControllersModule {}
