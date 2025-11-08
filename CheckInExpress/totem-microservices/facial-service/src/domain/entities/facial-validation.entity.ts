import { AggregateRoot } from './base.entity';
import { FacialValidationId, SessionId, HotelId } from '../value-objects';
import { FacialValidationStatus, FacialValidationType } from '../enums';

export interface FacialValidationProps {
  id?: FacialValidationId;
  hotelId: HotelId;
  sessionId: SessionId;
  type: FacialValidationType;
  status?: FacialValidationStatus;
  faceId?: string;
  confidenceScore?: number;
  imageData?: string;
  templateData?: string;
  metadata?: FacialMetadata;
  startedAt?: Date;
  completedAt?: Date;
  expiresAt?: Date;
}

export interface FacialMetadata {
  landmarks?: FacialLandmarks;
  quality?: ImageQuality;
  attributes?: FacialAttributes;
  emotions?: FacialEmotions;
}

export interface FacialLandmarks {
  leftEye: { x: number; y: number };
  rightEye: { x: number; y: number };
  nose: { x: number; y: number };
  mouth: { x: number; y: number };
  chin?: { x: number; y: number };
}

export interface ImageQuality {
  blur: number;
  exposure: number;
  noise: number;
  brightness: number;
  contrast: number;
}

export interface FacialAttributes {
  age?: number;
  gender?: 'male' | 'female' | 'unknown';
  glasses?: boolean;
  facialHair?: boolean;
  makeup?: boolean;
}

export interface FacialEmotions {
  anger: number;
  contempt: number;
  disgust: number;
  fear: number;
  happiness: number;
  neutral: number;
  sadness: number;
  surprise: number;
}

export class FacialValidation extends AggregateRoot {
  private id: FacialValidationId;
  private hotelId: HotelId;
  private sessionId: SessionId;
  private type: FacialValidationType;
  private status: FacialValidationStatus;
  private faceId?: string;
  private confidenceScore?: number;
  private imageData?: string;
  private templateData?: string;
  private metadata?: FacialMetadata;
  private startedAt: Date;
  private completedAt?: Date;
  private expiresAt?: Date;

  constructor(props: FacialValidationProps) {
    super();
    this.id = props.id || new FacialValidationId();
    this.hotelId = props.hotelId;
    this.sessionId = props.sessionId;
    this.type = props.type;
    this.status = props.status || FacialValidationStatus.PENDING;
    this.faceId = props.faceId;
    this.confidenceScore = props.confidenceScore;
    this.imageData = props.imageData;
    this.templateData = props.templateData;
    this.metadata = props.metadata;
    this.startedAt = props.startedAt || new Date();
    this.completedAt = props.completedAt;
    this.expiresAt = props.expiresAt;

    if (this.status === FacialValidationStatus.PENDING) {
      this.addDomainEvent({
        eventName: 'facial.validation.started',
        occurredAt: new Date(),
        aggregateId: this.id.toString(),
        payload: {
          facialValidationId: this.id.toString(),
          hotelId: this.hotelId.toString(),
          sessionId: this.sessionId.toString(),
          type: this.type,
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

  public getType(): FacialValidationType {
    return this.type;
  }

  public getStatus(): FacialValidationStatus {
    return this.status;
  }

  public getFaceId(): string | undefined {
    return this.faceId;
  }

  public getConfidenceScore(): number | undefined {
    return this.confidenceScore;
  }

  public getImageData(): string | undefined {
    return this.imageData;
  }

  public getTemplateData(): string | undefined {
    return this.templateData;
  }

  public getMetadata(): FacialMetadata | undefined {
    return this.metadata;
  }

  public isPending(): boolean {
    return this.status === FacialValidationStatus.PENDING;
  }

  public isCompleted(): boolean {
    return this.status === FacialValidationStatus.COMPLETED;
  }

  public isFailed(): boolean {
    return this.status === FacialValidationStatus.FAILED;
  }

  public isExpired(): boolean {
    return this.expiresAt ? new Date() > this.expiresAt : false;
  }

  public markAsSuccess(faceId: string, confidenceScore: number, metadata?: FacialMetadata): void {
    if (this.status !== FacialValidationStatus.PENDING) {
      throw new Error('Facial validation is not in pending status');
    }

    this.status = FacialValidationStatus.COMPLETED;
    this.faceId = faceId;
    this.confidenceScore = confidenceScore;
    this.metadata = metadata;
    this.completedAt = new Date();

    this.addDomainEvent({
      eventName: 'facial.validation.completed',
      occurredAt: new Date(),
      aggregateId: this.id.toString(),
      payload: {
        facialValidationId: this.id.toString(),
        sessionId: this.sessionId.toString(),
        type: this.type,
        faceId,
        confidenceScore,
        success: true,
      },
    });
  }

  public markAsFailed(reason: string, errorCode?: string): void {
    if (this.status !== FacialValidationStatus.PENDING) {
      throw new Error('Facial validation is not in pending status');
    }

    this.status = FacialValidationStatus.FAILED;
    this.completedAt = new Date();

    this.addDomainEvent({
      eventName: 'facial.validation.failed',
      occurredAt: new Date(),
      aggregateId: this.id.toString(),
      payload: {
        facialValidationId: this.id.toString(),
        sessionId: this.sessionId.toString(),
        type: this.type,
        reason,
        errorCode,
        success: false,
      },
    });
  }

  public setImageData(imageData: string): void {
    this.imageData = imageData;
  }

  public setTemplateData(templateData: string): void {
    this.templateData = templateData;
  }

  public setMetadata(metadata: FacialMetadata): void {
    this.metadata = metadata;
  }

  public toJSON(): any {
    return {
      id: this.id.toString(),
      hotelId: this.hotelId.toString(),
      sessionId: this.sessionId.toString(),
      type: this.type,
      status: this.status,
      faceId: this.faceId,
      confidenceScore: this.confidenceScore,
      imageData: this.imageData,
      templateData: this.templateData,
      metadata: this.metadata,
      startedAt: this.startedAt,
      completedAt: this.completedAt,
      expiresAt: this.expiresAt,
    };
  }
}
