import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { CancelSessionCommand } from './cancel-session.command';
import { SessionLifecycleService } from '../../services/session-lifecycle.service';
import { SessionRepository } from '../../repositories/session.repository';
import { SESSION_REPOSITORY_TOKEN } from '../../../infrastructure/database/database.module';

@CommandHandler(CancelSessionCommand)
export class CancelSessionHandler implements ICommandHandler<CancelSessionCommand> {
  constructor(
    private readonly sessionLifecycleService: SessionLifecycleService,
    @Inject(SESSION_REPOSITORY_TOKEN)
    private readonly sessionRepository: SessionRepository,
  ) {}

  async execute(command: CancelSessionCommand): Promise<void> {
    const { sessionId, hotelId } = command;

    const session = await this.sessionRepository.findById(sessionId, hotelId);
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`);
    }

    await this.sessionLifecycleService.cancelSession(session);
    await this.sessionRepository.save(session);
  }
}
