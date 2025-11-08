import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetSessionQuery } from './get-session.query';
import { SessionRepository } from '../../repositories/session.repository';
import { SESSION_REPOSITORY_TOKEN } from '../../../infrastructure/database/database.module';

@QueryHandler(GetSessionQuery)
export class GetSessionHandler implements IQueryHandler<GetSessionQuery> {
  constructor(
    @Inject(SESSION_REPOSITORY_TOKEN)
    private readonly sessionRepository: SessionRepository,
  ) {}

  async execute(query: GetSessionQuery) {
    const { sessionId, hotelId } = query;

    const session = await this.sessionRepository.findById(sessionId, hotelId);
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`);
    }

    return session.toJSON();
  }
}
