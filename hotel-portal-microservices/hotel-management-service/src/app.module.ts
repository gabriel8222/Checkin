import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TerminusModule } from '@nestjs/terminus';
import { HotelsModule } from './modules/hotels/hotels.module';
import { UsersModule } from './modules/users/users.module';
import { RolesModule } from './modules/roles/roles.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { HotelPortalModule } from './modules/hotel-portal/hotel-portal.module';
import { MetricsModule as AppMetricsModule } from './modules/metrics/metrics.module';
import { HotelNetworksModule } from './modules/hotel-networks/hotel-networks.module';
import { ReportsModule } from './modules/reports/reports.module';
import { PortalUsersModule } from './modules/portal-users/portal-users.module';
import { DatabaseModule } from './database/database.module';
import { EventsModule } from './events/events.module';
import { WebSocketModule } from './websocket/websocket.module';
import { AuthModule } from './common/auth/auth.module';
import { HealthController } from './health.controller';
import { MetricsController } from './metrics.controller';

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
    AuthModule,
    HotelsModule,
    UsersModule,
    RolesModule,
    DashboardModule,
    HotelPortalModule,
    AppMetricsModule,
    HotelNetworksModule,
    ReportsModule,
    PortalUsersModule,
  ],
  controllers: [HealthController, MetricsController],
})
export class AppModule {}
