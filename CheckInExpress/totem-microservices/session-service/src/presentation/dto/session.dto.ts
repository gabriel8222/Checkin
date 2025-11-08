import { IsEnum, IsOptional, IsNumber, IsString, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { OperationType, SessionStatus } from '../../domain/enums';

export class CreateSessionDto {
  @ApiProperty({
    description: 'Type of operation',
    enum: OperationType,
    example: OperationType.CHECKIN,
  })
  @IsEnum(OperationType)
  operationType: OperationType;

  @ApiProperty({
    description: 'Session timeout in minutes',
    minimum: 5,
    maximum: 120,
    default: 30,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(5)
  @Max(120)
  sessionTimeoutMinutes?: number;
}

export class SessionResponseDto {
  @ApiProperty({
    description: 'Session ID',
    example: 'SESSION_ABC123DEF456',
  })
  sessionId: string;

  @ApiProperty({
    description: 'Hotel ID',
    example: 'HOTEL_001',
  })
  hotelId: string;

  @ApiProperty({
    description: 'Session status',
    enum: SessionStatus,
    example: SessionStatus.ACTIVE,
  })
  status: SessionStatus;

  @ApiProperty({
    description: 'Totem ID',
    example: 'TOTEM_LOBBY_01',
  })
  totemId: string;

  @ApiProperty({
    description: 'Operation type',
    enum: OperationType,
    example: OperationType.CHECKIN,
  })
  operationType: OperationType;

  @ApiProperty({
    description: 'Reservation code',
    example: 'RES123456',
    required: false,
  })
  reservationCode?: string;

  @ApiProperty({
    description: 'Session start time',
    example: '2024-01-15T10:00:00.000Z',
  })
  startedAt: Date;

  @ApiProperty({
    description: 'Session expiration time',
    example: '2024-01-15T10:30:00.000Z',
  })
  expiresAt: Date;

  @ApiProperty({
    description: 'Session completion time',
    example: '2024-01-15T10:25:00.000Z',
    required: false,
  })
  completedAt?: Date;

  @ApiProperty({
    description: 'Whether QR validation is completed',
    example: true,
  })
  hasQRValidation: boolean;

  @ApiProperty({
    description: 'Whether facial validation is completed',
    example: false,
  })
  hasFacialValidation: boolean;

  @ApiProperty({
    description: 'Whether session is ready to complete',
    example: false,
  })
  isReadyToComplete: boolean;

  @ApiProperty({
    description: 'Remaining seconds until expiration',
    example: 1500,
  })
  remainingSeconds: number;
}

export class SessionStatsDto {
  @ApiProperty({
    description: 'Session ID',
    example: 'SESSION_ABC123DEF456',
  })
  sessionId: string;

  @ApiProperty({
    description: 'Session status',
    enum: SessionStatus,
    example: SessionStatus.ACTIVE,
  })
  status: SessionStatus;

  @ApiProperty({
    description: 'Operation type',
    enum: OperationType,
    example: OperationType.CHECKIN,
  })
  operationType: OperationType;

  @ApiProperty({
    description: 'Session duration in seconds',
    example: 300,
  })
  durationSeconds: number;

  @ApiProperty({
    description: 'Remaining seconds until expiration',
    example: 1500,
  })
  remainingSeconds: number;

  @ApiProperty({
    description: 'Whether QR validation is completed',
    example: true,
  })
  hasQRValidation: boolean;

  @ApiProperty({
    description: 'Whether facial validation is completed',
    example: false,
  })
  hasFacialValidation: boolean;

  @ApiProperty({
    description: 'Whether session is ready to complete',
    example: false,
  })
  isReadyToComplete: boolean;

  @ApiProperty({
    description: 'Whether session is expired',
    example: false,
  })
  isExpired: boolean;
}
