import { AggregateRoot } from './base.entity';
import { ValidationId, SessionId, HotelId } from '../value-objects';
import { ValidationType, ValidationStatus, ValidationMethod } from '../enums';

export interface ValidationProps {
  id?: ValidationId;
  hotelId: HotelId;
  sessionId: SessionId;
  type: ValidationType;
  method: ValidationMethod;
  status?: ValidationStatus;
  data?: any;
  result?: ValidationResult;
  startedAt?: Date;
  completedAt?: Date;
  expiresAt?: Date;
}

export interface ValidationResult {
  success: boolean;
  message: string;
  data?: any;
  errorCode?: string;
}

export class Validation extends AggregateRoot {
  private id: ValidationId;
  private hotelId: HotelId;
  private sessionId: SessionId;
  private type: ValidationType;
  private method: ValidationMethod;
  private status: ValidationStatus;
  private data?: any;
  private result?: ValidationResult;
  private startedAt: Date;
  private completedAt?: Date;
  private expiresAt?: Date;

  constructor(props: ValidationProps) {
    super();
    this.id = props.id || new ValidationId();
    this.hotelId = props.hotelId;
    this.sessionId = props.sessionId;
    this.type = props.type;
    this.method = props.method;
    this.status = props.status || ValidationStatus.PENDING;
    this.data = props.data;
    this.result = props.result;
    this.startedAt = props.startedAt || new Date();
    this.completedAt = props.completedAt;
    this.expiresAt = props.expiresAt;

    if (this.status === ValidationStatus.PENDING) {
      this.addDomainEvent({
        eventName: 'validation.started',
        occurredAt: new Date(),
        aggregateId: this.id.toString(),
        payload: {
          validationId: this.id.toString(),
          hotelId: this.hotelId.toString(),
          sessionId: this.sessionId.toString(),
          type: this.type,
          method: this.method,
        },
      });
    }
  }

  public getId(): string {
    return this.id.toString();
  }

  public getHotelId(): HotelId {
    return this.hotelId;
  }

  public getSessionId(): SessionId {
    return this.sessionId;
  }

  public getType(): ValidationType {
    return this.type;
  }

  public getMethod(): ValidationMethod {
    return this.method;
  }

  public getStatus(): ValidationStatus {
    return this.status;
  }

  public getData(): any {
    return this.data;
  }

  public getResult(): ValidationResult | undefined {
    return this.result;
  }

  public isPending(): boolean {
    return this.status === ValidationStatus.PENDING;
  }

  public isCompleted(): boolean {
    return this.status === ValidationStatus.COMPLETED;
  }

  public isFailed(): boolean {
    return this.status === ValidationStatus.FAILED;
  }

  public isExpired(): boolean {
    return this.expiresAt ? new Date() > this.expiresAt : false;
  }

  public markAsSuccess(result: ValidationResult): void {
    if (this.status !== ValidationStatus.PENDING) {
      throw new Error('Validation is not in pending status');
    }

    this.status = ValidationStatus.COMPLETED;
    this.result = result;
    this.completedAt = new Date();

    this.addDomainEvent({
      eventName: 'validation.completed',
      occurredAt: new Date(),
      aggregateId: this.id.toString(),
      payload: {
        validationId: this.id.toString(),
        sessionId: this.sessionId.toString(),
        type: this.type,
        method: this.method,
        success: true,
        result: result,
      },
    });
  }

  public markAsFailed(result: ValidationResult): void {
    if (this.status !== ValidationStatus.PENDING) {
      throw new Error('Validation is not in pending status');
    }

    this.status = ValidationStatus.FAILED;
    this.result = result;
    this.completedAt = new Date();

    this.addDomainEvent({
      eventName: 'validation.failed',
      occurredAt: new Date(),
      aggregateId: this.id.toString(),
      payload: {
        validationId: this.id.toString(),
        sessionId: this.sessionId.toString(),
        type: this.type,
        method: this.method,
        success: false,
        result: result,
      },
    });
  }

  public setData(data: any): void {
    this.data = data;
  }

  public toJSON(): any {
    return {
      id: this.id.toString(),
      hotelId: this.hotelId.toString(),
      sessionId: this.sessionId.toString(),
      type: this.type,
      method: this.method,
      status: this.status,
      data: this.data,
      result: this.result,
      startedAt: this.startedAt,
      completedAt: this.completedAt,
      expiresAt: this.expiresAt,
    };
  }
}
