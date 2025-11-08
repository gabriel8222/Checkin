import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateSessionCommand } from './create-session.command';
import { SessionLifecycleService } from '../../services/session-lifecycle.service';
import { Session } from '../../entities/session.entity';

@CommandHandler(CreateSessionCommand)
export class CreateSessionHandler implements ICommandHandler<CreateSessionCommand> {
  constructor(
    private readonly sessionLifecycleService: SessionLifecycleService,
  ) {}

  async execute(command: CreateSessionCommand): Promise<Session> {
    const { hotelId, totemId, operationType, sessionTimeoutMinutes } = command;

    return this.sessionLifecycleService.createSession({
      hotelId,
      totemId,
      operationType,
      sessionTimeoutMinutes,
    });
  }
}
