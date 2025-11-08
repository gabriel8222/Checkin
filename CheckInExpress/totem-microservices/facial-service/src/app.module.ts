import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CqrsModule } from '@nestjs/cqrs';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ThrottlerModule } from '@nestjs/throttler';
import { TerminusModule } from '@nestjs/terminus';

// Domain modules
import { FacialModule } from './domain/facial/facial.module';

// Infrastructure modules
import { DatabaseModule } from './infrastructure/database/database.module';
import { CacheModule } from './infrastructure/cache/cache.module';
import { MessagingModule } from './infrastructure/messaging/messaging.module';
import { AzureFaceModule } from './infrastructure/azure-face/azure-face.module';
import { PythonFacialModule } from './infrastructure/python-facial/python-facial.module';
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
        limit: 50, // 50 requests per minute (facial processing is resource intensive)
      },
    ]),

    // Health checks
    TerminusModule,

    // Shared modules
    SharedModule,

    // Domain modules
    FacialModule,

    // Infrastructure modules
    DatabaseModule,
    CacheModule,
    MessagingModule,
    AzureFaceModule,
    PythonFacialModule,
    AuthModule,
    ResilienceModule,

    // Presentation modules
    ControllersModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
