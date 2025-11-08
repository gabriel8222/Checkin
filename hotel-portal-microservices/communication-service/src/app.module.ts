import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TerminusModule } from '@nestjs/terminus';
import { TicketsModule } from './modules/tickets/tickets.module';
import { MessagesModule } from './modules/messages/messages.module';
import { ChannelsModule } from './modules/channels/channels.module';
import { EmailModule } from './modules/email/email.module';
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
    TicketsModule,
    MessagesModule,
    ChannelsModule,
    EmailModule,
  ],
  controllers: [HealthController, MetricsController],
  providers: [IdempotencyInterceptor],
})
export class AppModule {}
