import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TerminusModule } from '@nestjs/terminus';
import { SessionController } from './session.controller';
import { HealthController } from './health.controller';

@Module({
  imports: [
    CqrsModule,
    TerminusModule,
  ],
  controllers: [
    SessionController,
    HealthController,
  ],
})
export class ControllersModule {}
