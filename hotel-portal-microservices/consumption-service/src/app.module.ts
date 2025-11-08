import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TerminusModule } from '@nestjs/terminus';
import { ConsumptionsModule } from './modules/consumptions/consumptions.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { ItemsModule } from './modules/items/items.module';
import { SyncModule } from './modules/sync/sync.module';
import { DatabaseModule } from './database/database.module';
import { EventsModule } from './events/events.module';
import { WebSocketModule } from './websocket/websocket.module';
import { HealthController } from './health.controller';
import { MetricsController } from './metrics.controller';
import { IdempotencyInterceptor } from './common/interceptors/idempotency.interceptor';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    TerminusModule,
    DatabaseModule,
    EventsModule,
    WebSocketModule,
    ConsumptionsModule,
    CategoriesModule,
    ItemsModule,
    SyncModule,
  ],
  controllers: [HealthController, MetricsController],
  providers: [IdempotencyInterceptor],
})
export class AppModule {}
