import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { CompleteSessionCommand } from './complete-session.command';
import { SessionLifecycleService } from '../../services/session-lifecycle.service';
import { SessionRepository } from '../../repositories/session.repository';
import { SESSION_REPOSITORY_TOKEN } from '../../../infrastructure/database/database.module';

@CommandHandler(CompleteSessionCommand)
export class CompleteSessionHandler implements ICommandHandler<CompleteSessionCommand> {
  constructor(
    private readonly sessionLifecycleService: SessionLifecycleService,
    @Inject(SESSION_REPOSITORY_TOKEN)
    private readonly sessionRepository: SessionRepository,
  ) {}

  async execute(command: CompleteSessionCommand): Promise<void> {
    const { sessionId, hotelId } = command;

    const session = await this.sessionRepository.findById(sessionId, hotelId);
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`);
    }

    await this.sessionLifecycleService.completeSession(session);
    await this.sessionRepository.save(session);
  }
}
