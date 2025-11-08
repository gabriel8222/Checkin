import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { EventEmitterModule } from '@nestjs/event-emitter';

// Infrastructure
import { DatabaseModule } from '../../infrastructure/database/database.module';

// Services
import { SessionLifecycleService } from '../services/session-lifecycle.service';

// Commands
import { CreateSessionHandler } from './commands/create-session.handler';
import { CompleteSessionHandler } from './commands/complete-session.handler';
import { CancelSessionHandler } from './commands/cancel-session.handler';

// Queries
import { GetSessionHandler } from './queries/get-session.handler';
import { GetSessionStatsHandler } from './queries/get-session-stats.handler';

// Event Handlers
import { SessionStartedHandler } from './events/session-started.handler';
import { SessionCompletedHandler } from './events/session-completed.handler';

const CommandHandlers = [
  CreateSessionHandler,
  CompleteSessionHandler,
  CancelSessionHandler,
];

const QueryHandlers = [
  GetSessionHandler,
  GetSessionStatsHandler,
];

const EventHandlers = [
  SessionStartedHandler,
  SessionCompletedHandler,
];

@Module({
  imports: [
    CqrsModule,
    EventEmitterModule,
    DatabaseModule,
  ],
  providers: [
    SessionLifecycleService,
    ...CommandHandlers,
    ...QueryHandlers,
    ...EventHandlers,
  ],
  exports: [
    SessionLifecycleService,
  ],
})
export class SessionModule {}
