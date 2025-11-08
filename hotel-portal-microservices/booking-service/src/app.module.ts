import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TerminusModule } from '@nestjs/terminus';
import { BookingsModule } from './modules/bookings/bookings.module';
import { GuestsModule } from './modules/guests/guests.module';
import { HotelsModule } from './modules/hotels/hotels.module';
import { ConsumptionsModule } from './modules/consumptions/consumptions.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { FNRHModule } from './modules/fnrh/fnrh.module';
import { TotemModule } from './modules/totem/totem.module';
import { CheckoutModule } from './modules/checkout/checkout.module';
import { IntegrationModule } from './modules/integration/integration.module';
import { RoomsModule } from './modules/rooms/rooms.module';
import { RoomTypesModule } from './modules/room-types/room-types.module';
import { DatabaseModule } from './database/database.module';
import { EventsModule } from './events/events.module';
import { WebSocketModule } from './websocket/websocket.module';
import { HealthController } from './health.controller';
import { HealthSimpleController } from './health-simple.controller';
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
    BookingsModule,
    GuestsModule,
    HotelsModule,
    ConsumptionsModule,
    PaymentsModule,
    FNRHModule,
    TotemModule,
    CheckoutModule,
    IntegrationModule,
    RoomsModule,
    RoomTypesModule,
  ],
  controllers: [HealthController, HealthSimpleController, MetricsController],
  providers: [IdempotencyInterceptor],
})
export class AppModule {}
