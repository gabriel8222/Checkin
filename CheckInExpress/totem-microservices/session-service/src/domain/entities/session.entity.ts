import { AggregateRoot } from './base.entity';
import { SessionId, TotemId, ReservationCode, HotelId } from '../value-objects';
import { SessionStatus, OperationType } from '../enums';

export interface SessionProps {
  id?: SessionId;
  hotelId: HotelId;
  totemId: TotemId;
  operationType: OperationType;
  status?: SessionStatus;
  reservationCode?: ReservationCode;
  startedAt?: Date;
  expiresAt: Date;
  completedAt?: Date;
  guestData?: GuestData;
  hotelData?: HotelData;
  qrValidated?: boolean;
  facialValidated?: boolean;
}

export interface GuestData {
  id: string;
  name: string;
  document: string;
  email: string;
  phone?: string;
  facialTemplate?: string;
}

export interface HotelData {
  id: string;
  name: string;
  roomNumber?: string;
}

export class Session extends AggregateRoot {
  private id: SessionId;
  private hotelId: HotelId;
  private totemId: TotemId;
  private operationType: OperationType;
  private status: SessionStatus;
  private reservationCode?: ReservationCode;
  private startedAt: Date;
  private expiresAt: Date;
  private completedAt?: Date;
  private guestData?: GuestData;
  private hotelData?: HotelData;
  private qrValidated: boolean = false;
  private facialValidated: boolean = false;

  constructor(props: SessionProps) {
    super();
    this.id = props.id || new SessionId();
    this.hotelId = props.hotelId;
    this.totemId = props.totemId;
    this.operationType = props.operationType;
    this.status = props.status || SessionStatus.ACTIVE;
    this.reservationCode = props.reservationCode;
    this.startedAt = props.startedAt || new Date();
    this.expiresAt = props.expiresAt;
    this.completedAt = props.completedAt;
    this.guestData = props.guestData;
    this.hotelData = props.hotelData;
    this.qrValidated = props.qrValidated || false;
    this.facialValidated = props.facialValidated || false;

    if (this.status === SessionStatus.ACTIVE) {
      this.addDomainEvent({
        eventName: 'session.started',
        occurredAt: new Date(),
        aggregateId: this.id.toString(),
        payload: {
          sessionId: this.id.toString(),
          hotelId: this.hotelId.toString(),
          totemId: this.totemId.toString(),
          operationType: this.operationType,
        },
      });
    }
  }

  public getId(): string {
    return this.id.toString();
  }

  public getSessionId(): SessionId {
    return this.id;
  }

  public getHotelId(): HotelId {
    return this.hotelId;
  }

  public getTotemId(): TotemId {
    return this.totemId;
  }

  public getOperationType(): OperationType {
    return this.operationType;
  }

  public getStatus(): SessionStatus {
    return this.status;
  }

  public getReservationCode(): ReservationCode | undefined {
    return this.reservationCode;
  }

  public getGuestData(): GuestData | undefined {
    return this.guestData;
  }

  public getHotelData(): HotelData | undefined {
    return this.hotelData;
  }

  public isActive(): boolean {
    return this.status === SessionStatus.ACTIVE && !this.isExpired();
  }

  public isExpired(): boolean {
    return new Date() > this.expiresAt;
  }

  public isCompleted(): boolean {
    return this.status === SessionStatus.COMPLETED;
  }

  public hasQRValidation(): boolean {
    return this.qrValidated;
  }

  public hasFacialValidation(): boolean {
    return this.facialValidated;
  }

  public isReadyToComplete(): boolean {
    if (this.operationType === OperationType.CHECKIN) {
      return this.hasQRValidation() && this.hasFacialValidation();
    }
    return this.hasQRValidation();
  }

  public setReservationCode(code: ReservationCode): void {
    if (this.reservationCode) {
      throw new Error('Reservation code already set');
    }
    this.reservationCode = code;
  }

  public setGuestData(data: GuestData): void {
    this.guestData = data;
  }

  public setHotelData(data: HotelData): void {
    this.hotelData = data;
  }

  public markQRValidated(): void {
    if (this.qrValidated) {
      throw new Error('QR code already validated');
    }
    this.qrValidated = true;
    
    this.addDomainEvent({
      eventName: 'session.qr.validated',
      occurredAt: new Date(),
      aggregateId: this.id.toString(),
      payload: {
        sessionId: this.id.toString(),
        totemId: this.totemId.toString(),
        validated: true,
      },
    });
  }

  public markFacialValidated(): void {
    if (this.facialValidated) {
      throw new Error('Facial validation already completed');
    }
    this.facialValidated = true;
    
    this.addDomainEvent({
      eventName: 'session.facial.validated',
      occurredAt: new Date(),
      aggregateId: this.id.toString(),
      payload: {
        sessionId: this.id.toString(),
        totemId: this.totemId.toString(),
        validated: true,
      },
    });
  }

  public complete(): void {
    if (!this.isReadyToComplete()) {
      throw new Error('Session is not ready to be completed');
    }

    this.status = SessionStatus.COMPLETED;
    this.completedAt = new Date();

    const eventName = this.operationType === OperationType.CHECKIN
      ? 'session.checkin.completed'
      : 'session.checkout.completed';

    this.addDomainEvent({
      eventName,
      occurredAt: new Date(),
      aggregateId: this.id.toString(),
      payload: {
        sessionId: this.id.toString(),
        totemId: this.totemId.toString(),
        reservationCode: this.reservationCode?.toString(),
        completedAt: this.completedAt,
      },
    });
  }

  public cancel(): void {
    if (this.status === SessionStatus.COMPLETED) {
      throw new Error('Cannot cancel a completed session');
    }

    this.status = SessionStatus.CANCELLED;

    this.addDomainEvent({
      eventName: 'session.cancelled',
      occurredAt: new Date(),
      aggregateId: this.id.toString(),
      payload: {
        sessionId: this.id.toString(),
        cancelledAt: new Date(),
      },
    });
  }

  public expire(): void {
    if (this.status === SessionStatus.COMPLETED) {
      throw new Error('Cannot expire a completed session');
    }

    this.status = SessionStatus.EXPIRED;

    this.addDomainEvent({
      eventName: 'session.expired',
      occurredAt: new Date(),
      aggregateId: this.id.toString(),
      payload: {
        sessionId: this.id.toString(),
        expiredAt: new Date(),
      },
    });
  }

  public toJSON(): any {
    return {
      id: this.id.toString(),
      hotelId: this.hotelId.toString(),
      totemId: this.totemId.toString(),
      operationType: this.operationType,
      status: this.status,
      reservationCode: this.reservationCode?.toString(),
      startedAt: this.startedAt,
      expiresAt: this.expiresAt,
      completedAt: this.completedAt,
      hasQRValidation: this.hasQRValidation(),
      hasFacialValidation: this.hasFacialValidation(),
      isReadyToComplete: this.isReadyToComplete(),
      guestData: this.guestData,
      hotelData: this.hotelData,
    };
  }
}
