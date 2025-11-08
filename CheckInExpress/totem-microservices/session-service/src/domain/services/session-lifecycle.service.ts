import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Session } from '../entities/session.entity';
import { SessionId, TotemId, HotelId } from '../value-objects';
import { OperationType, SessionStatus } from '../enums';

export interface CreateSessionOptions {
  hotelId: string;
  totemId: string;
  operationType: OperationType;
  sessionTimeoutMinutes?: number;
}

@Injectable()
export class SessionLifecycleService {
  private readonly logger = new Logger(SessionLifecycleService.name);
  private readonly defaultSessionTimeout: number;

  constructor(
    private readonly configService: ConfigService,
    private readonly eventEmitter: EventEmitter2,
  ) {
    this.defaultSessionTimeout = this.configService.get<number>(
      'session.timeoutMinutes',
      30,
    );
  }

  /**
   * Creates a new session
   */
  public createSession(options: CreateSessionOptions): Session {
    const sessionId = new SessionId();
    const hotelId = new HotelId(options.hotelId);
    const totemId = new TotemId(options.totemId);
    const expiresAt = this.calculateExpiration(
      options.sessionTimeoutMinutes || this.defaultSessionTimeout,
    );

    const session = new Session({
      id: sessionId,
      hotelId,
      totemId,
      operationType: options.operationType,
      expiresAt,
      status: SessionStatus.ACTIVE,
    });

    // Set event emitter for domain events
    session.setEventEmitter(this.eventEmitter);

    this.logger.log(`Session created: ${sessionId.toString()} for hotel: ${hotelId.toString()}`);
    
    return session;
  }

  /**
   * Completes a session
   */
  public async completeSession(session: Session): Promise<void> {
    if (!session.isReadyToComplete()) {
      throw new Error('Session is not ready to be completed');
    }

    session.complete();
    await session.publishDomainEvents();

    this.logger.log(`Session completed: ${session.getId()}`);
  }

  /**
   * Cancels a session
   */
  public async cancelSession(session: Session): Promise<void> {
    session.cancel();
    await session.publishDomainEvents();

    this.logger.log(`Session cancelled: ${session.getId()}`);
  }

  /**
   * Expires a session
   */
  public async expireSession(session: Session): Promise<void> {
    session.expire();
    await session.publishDomainEvents();

    this.logger.log(`Session expired: ${session.getId()}`);
  }

  /**
   * Checks and expires sessions if needed
   */
  public async checkAndExpireSession(session: Session): Promise<boolean> {
    if (session.isExpired() && session.getStatus() === SessionStatus.ACTIVE) {
      await this.expireSession(session);
      return true;
    }
    return false;
  }

  /**
   * Extends session expiration
   */
  public extendSession(
    session: Session,
    additionalMinutes: number,
  ): Date {
    const currentExpiration = new Date(session.toJSON().expiresAt);
    const newExpiration = new Date(currentExpiration);
    newExpiration.setMinutes(newExpiration.getMinutes() + additionalMinutes);

    this.logger.log(
      `Session ${session.getId()} extended by ${additionalMinutes} minutes`,
    );

    return newExpiration;
  }

  /**
   * Calculates session expiration time
   */
  private calculateExpiration(minutes: number): Date {
    const expiration = new Date();
    expiration.setMinutes(expiration.getMinutes() + minutes);
    return expiration;
  }

  /**
   * Gets session statistics
   */
  public getSessionStatistics(session: Session): any {
    const now = new Date();
    const startedAt = new Date(session.toJSON().startedAt);
    const expiresAt = new Date(session.toJSON().expiresAt);
    
    const durationMs = now.getTime() - startedAt.getTime();
    const remainingMs = Math.max(0, expiresAt.getTime() - now.getTime());

    return {
      sessionId: session.getId(),
      status: session.getStatus(),
      operationType: session.getOperationType(),
      durationSeconds: Math.floor(durationMs / 1000),
      remainingSeconds: Math.floor(remainingMs / 1000),
      hasQRValidation: session.hasQRValidation(),
      hasFacialValidation: session.hasFacialValidation(),
      isReadyToComplete: session.isReadyToComplete(),
      isExpired: session.isExpired(),
    };
  }

  /**
   * Validates session state transitions
   */
  public canTransitionTo(
    session: Session,
    targetStatus: SessionStatus,
  ): boolean {
    const currentStatus = session.getStatus();

    // Define valid transitions
    const validTransitions: Record<SessionStatus, SessionStatus[]> = {
      [SessionStatus.ACTIVE]: [
        SessionStatus.COMPLETED,
        SessionStatus.CANCELLED,
        SessionStatus.EXPIRED,
      ],
      [SessionStatus.COMPLETED]: [],
      [SessionStatus.CANCELLED]: [],
      [SessionStatus.EXPIRED]: [],
    };

    return validTransitions[currentStatus]?.includes(targetStatus) || false;
  }

  /**
   * Handles session timeout
   */
  public async handleSessionTimeout(sessionId: string): Promise<void> {
    this.logger.warn(`Session timeout detected: ${sessionId}`);
    
    // Emit timeout event
    await this.eventEmitter.emitAsync('session.timeout', {
      sessionId,
      occurredAt: new Date(),
    });
  }

  /**
   * Handles idle timeout
   */
  public async handleIdleTimeout(sessionId: string): Promise<void> {
    this.logger.warn(`Session idle timeout detected: ${sessionId}`);
    
    // Emit idle timeout event
    await this.eventEmitter.emitAsync('session.idle', {
      sessionId,
      occurredAt: new Date(),
    });
  }
}
