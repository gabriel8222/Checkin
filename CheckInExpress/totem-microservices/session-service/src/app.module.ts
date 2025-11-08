import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CqrsModule } from '@nestjs/cqrs';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ThrottlerModule } from '@nestjs/throttler';
import { TerminusModule } from '@nestjs/terminus';

// Domain modules
import { SessionModule } from './domain/session/session.module';

// Infrastructure modules
import { DatabaseModule } from './infrastructure/database/database.module';
import { CacheModule } from './infrastructure/cache/cache.module';
import { MessagingModule } from './infrastructure/messaging/messaging.module';
import { AuthModule } from './infrastructure/auth/auth.module';
import { ResilienceModule } from './infrastructure/resilience/resilience.module';
import { WebIntegrationModule } from './infrastructure/web-integration/web-integration.module';

// Application modules
import { ApplicationModule } from './application/application.module';

// Presentation modules
import { ControllersModule } from './presentation/controllers/controllers.module';
import { PresentationModule } from './presentation/presentation.module';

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
    SessionModule,

    // Infrastructure modules
    DatabaseModule,
    CacheModule,
    MessagingModule,
    AuthModule,
    ResilienceModule,
    WebIntegrationModule,

    // Application modules
    ApplicationModule,

    // Presentation modules
    ControllersModule,
    PresentationModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
