import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetSessionStatsQuery } from './get-session-stats.query';
import { SessionRepository } from '../../repositories/session.repository';
import { SessionLifecycleService } from '../../services/session-lifecycle.service';
import { SESSION_REPOSITORY_TOKEN } from '../../../infrastructure/database/database.module';

@QueryHandler(GetSessionStatsQuery)
export class GetSessionStatsHandler implements IQueryHandler<GetSessionStatsQuery> {
  constructor(
    @Inject(SESSION_REPOSITORY_TOKEN)
    private readonly sessionRepository: SessionRepository,
    private readonly sessionLifecycleService: SessionLifecycleService,
  ) {}

  async execute(query: GetSessionStatsQuery) {
    const { sessionId, hotelId } = query;

    const session = await this.sessionRepository.findById(sessionId, hotelId);
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`);
    }

    return this.sessionLifecycleService.getSessionStatistics(session);
  }
}
