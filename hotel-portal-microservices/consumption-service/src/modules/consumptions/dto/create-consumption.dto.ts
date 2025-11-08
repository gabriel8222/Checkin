import { IsString, IsOptional, IsInt, IsNumber, IsEnum, IsObject, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ConsumptionStatus } from '@prisma/client';

export class CreateConsumptionDto {
  @ApiProperty({
    description: 'Booking ID',
    example: 'uuid-string',
  })
  @IsString()
  bookingId: string;

  @ApiProperty({
    description: 'Hotel ID',
    example: 'uuid-string',
  })
  @IsString()
  hotelId: string;

  @ApiProperty({
    description: 'Guest ID',
    example: 'uuid-string',
  })
  @IsString()
  guestId: string;

  @ApiProperty({
    description: 'Item ID (optional)',
    example: 'uuid-string',
    required: false,
  })
  @IsOptional()
  @IsString()
  itemId?: string;

  @ApiProperty({
    description: 'Category ID',
    example: 'uuid-string',
  })
  @IsString()
  categoryId: string;

  @ApiProperty({
    description: 'Consumption description',
    example: 'Café da manhã',
  })
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Quantity consumed',
    example: 2,
    default: 1,
  })
  @IsInt()
  quantity?: number;

  @ApiProperty({
    description: 'Unit price',
    example: 15.50,
  })
  @IsNumber()
  unitPrice: number;

  @ApiProperty({
    description: 'Total price (calculated if not provided)',
    example: 31.00,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  totalPrice?: number;

  @ApiProperty({
    description: 'Currency',
    example: 'BRL',
    default: 'BRL',
  })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiProperty({
    description: 'Consumption status',
    example: 'PENDING',
    enum: ConsumptionStatus,
    default: ConsumptionStatus.PENDING,
  })
  @IsOptional()
  @IsEnum(ConsumptionStatus)
  status?: ConsumptionStatus;

  @ApiProperty({
    description: 'Consumption date',
    example: '2024-01-15T08:00:00Z',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  consumedAt?: Date;

  @ApiProperty({
    description: 'User ID who registered the consumption',
    example: 'uuid-string',
    required: false,
  })
  @IsOptional()
  @IsString()
  registeredBy?: string;

  @ApiProperty({
    description: 'Additional notes',
    example: 'Guest requested extra sugar',
    required: false,
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    description: 'Additional metadata',
    example: { location: 'room-101', time: 'morning' },
    required: false,
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;

  @ApiProperty({
    description: 'Idempotency key for duplicate prevention',
    example: 'unique-key-123',
    required: false,
  })
  @IsOptional()
  @IsString()
  idempotencyKey?: string;
}
