import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CqrsModule } from '@nestjs/cqrs';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ThrottlerModule } from '@nestjs/throttler';
import { TerminusModule } from '@nestjs/terminus';

// Domain modules
import { ValidationModule } from './domain/validation/validation.module';

// Infrastructure modules
import { DatabaseModule } from './infrastructure/database/database.module';
import { CacheModule } from './infrastructure/cache/cache.module';
import { MessagingModule } from './infrastructure/messaging/messaging.module';
import { ExternalServicesModule } from './infrastructure/external/external-services.module';
import { AuthModule } from './infrastructure/auth/auth.module';
import { ResilienceModule } from './infrastructure/resilience/resilience.module';

// Presentation modules
import { ControllersModule } from './presentation/controllers/controllers.module';

// Shared modules
import { SharedModule } from './shared/shared.module';

// Configuration
import configuration from './infrastructure/config/configuration';
import { validate } from './infrastructure/config/env.validation';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validate,
      envFilePath: ['.env.local', '.env'],
    }),

    // CQRS and Events
    CqrsModule,
    EventEmitterModule.forRoot({
      wildcard: false,
      delimiter: '.',
      newListener: false,
      removeListener: false,
      maxListeners: 10,
      verboseMemoryLeak: false,
      ignoreErrors: false,
    }),

    // Rate limiting
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 1 minute
        limit: 100, // 100 requests per minute
      },
    ]),

    // Health checks
    TerminusModule,

    // Shared modules
    SharedModule,

    // Domain modules
    ValidationModule,

    // Infrastructure modules
    DatabaseModule,
    CacheModule,
    MessagingModule,
    ExternalServicesModule,
    AuthModule,
    ResilienceModule,

    // Presentation modules
    ControllersModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
