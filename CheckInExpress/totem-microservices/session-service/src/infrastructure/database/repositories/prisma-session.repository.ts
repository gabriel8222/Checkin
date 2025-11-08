import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { SessionRepository } from '../../../domain/repositories/session.repository';
import { Session } from '../../../domain/entities/session.entity';
import { SessionId, TotemId, ReservationCode, HotelId } from '../../../domain/value-objects';
import { SessionStatus, OperationType } from '../../../domain/enums';

@Injectable()
export class PrismaSessionRepository implements SessionRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(sessionId: string, hotelId: string): Promise<Session | null> {
    const sessionData = await this.prisma.session.findFirst({
      where: { 
        id: sessionId,
        hotelId,  // ← Filtro por hotel
      },
    });

    if (!sessionData) {
      return null;
    }

    return this.toDomainEntity(sessionData);
  }

  async findByTotemId(totemId: string, hotelId: string): Promise<Session[]> {
    const sessionsData = await this.prisma.session.findMany({
      where: { 
        totemId,
        hotelId,  // ← Filtro por hotel
      },
      orderBy: { startedAt: 'desc' },
    });

    return sessionsData.map(sessionData => this.toDomainEntity(sessionData));
  }

  async findByHotelId(hotelId: string): Promise<Session[]> {
    const sessionsData = await this.prisma.session.findMany({
      where: { hotelId },
      orderBy: { startedAt: 'desc' },
    });

    return sessionsData.map(sessionData => this.toDomainEntity(sessionData));
  }

  async findByStatus(status: string, hotelId: string): Promise<Session[]> {
    const sessionsData = await this.prisma.session.findMany({
      where: { 
        status: status as SessionStatus,
        hotelId,  // ← Filtro por hotel
      },
      orderBy: { startedAt: 'desc' },
    });

    return sessionsData.map(sessionData => this.toDomainEntity(sessionData));
  }

  async save(session: Session): Promise<Session> {
    const sessionData = this.toPersistenceEntity(session);

    const savedSession = await this.prisma.session.upsert({
      where: { id: session.getId() },
      update: sessionData,
      create: sessionData,
    });

    return this.toDomainEntity(savedSession);
  }

  async delete(sessionId: string, hotelId: string): Promise<void> {
    await this.prisma.session.delete({
      where: { 
        id: sessionId,
        // Note: Prisma não suporta múltiplos campos em delete where
        // Validate hotelId before calling delete
      },
    });
  }

  async findExpiredSessions(hotelId?: string): Promise<Session[]> {
    const now = new Date();
    const where: any = {
      status: SessionStatus.ACTIVE,
      expiresAt: {
        lt: now,
      },
    };

    if (hotelId) {
      where.hotelId = hotelId;
    }

    const sessionsData = await this.prisma.session.findMany({
      where,
    });

    return sessionsData.map(sessionData => this.toDomainEntity(sessionData));
  }

  private toDomainEntity(sessionData: any): Session {
    return new Session({
      id: new SessionId(sessionData.id),
      hotelId: new HotelId(sessionData.hotelId),  // ← Adicionar hotelId
      totemId: new TotemId(sessionData.totemId),
      operationType: sessionData.operationType as OperationType,
      status: sessionData.status as SessionStatus,
      reservationCode: sessionData.reservationCode 
        ? new ReservationCode(sessionData.reservationCode) 
        : undefined,
      startedAt: sessionData.startedAt,
      expiresAt: sessionData.expiresAt,
      completedAt: sessionData.completedAt || undefined,
      guestData: sessionData.guestData as any,
      hotelData: sessionData.hotelData as any,
      qrValidated: sessionData.qrValidated,
      facialValidated: sessionData.facialValidated,
    });
  }

  private toPersistenceEntity(session: Session): any {
    const json = session.toJSON();
    return {
      id: json.id,
      hotelId: json.hotelId,  // ← Adicionar hotelId
      totemId: json.totemId,
      operationType: json.operationType,
      status: json.status,
      reservationCode: json.reservationCode,
      startedAt: json.startedAt,
      expiresAt: json.expiresAt,
      completedAt: json.completedAt,
      guestData: json.guestData || {},
      hotelData: json.hotelData || {},
      qrValidated: json.hasQRValidation,
      facialValidated: json.hasFacialValidation,
    };
  }
}
