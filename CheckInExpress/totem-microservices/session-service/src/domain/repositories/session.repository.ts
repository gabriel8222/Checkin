import { Session } from '../entities/session.entity';

export interface SessionRepository {
  findById(sessionId: string, hotelId: string): Promise<Session | null>;
  findByTotemId(totemId: string, hotelId: string): Promise<Session[]>;
  findByHotelId(hotelId: string): Promise<Session[]>;
  findByStatus(status: string, hotelId: string): Promise<Session[]>;
  save(session: Session): Promise<Session>;
  delete(sessionId: string, hotelId: string): Promise<void>;
  findExpiredSessions(hotelId?: string): Promise<Session[]>;
}
