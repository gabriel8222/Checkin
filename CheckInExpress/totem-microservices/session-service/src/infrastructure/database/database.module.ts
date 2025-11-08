import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { PrismaSessionRepository } from './repositories/prisma-session.repository';
import { SessionRepository } from '../../domain/repositories/session.repository';

export const SESSION_REPOSITORY_TOKEN = 'SessionRepository';

@Module({
  providers: [
    PrismaService,
    {
      provide: SESSION_REPOSITORY_TOKEN,
      useClass: PrismaSessionRepository,
    },
  ],
  exports: [
    PrismaService,
    SESSION_REPOSITORY_TOKEN,
  ],
})
export class DatabaseModule {}
