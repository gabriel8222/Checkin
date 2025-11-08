import { IsString, IsDateString, IsInt, IsNumber, IsOptional, IsUUID, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateBookingDto {
  @ApiProperty({
    description: 'Hotel ID',
    example: 'uuid',
    format: 'uuid',
  })
  @IsUUID('4', { message: 'Hotel ID must be a valid UUID' })
  @IsString({ message: 'Hotel ID must be a string' })
  hotelId: string;

  @ApiProperty({
    description: 'Room ID',
    example: 'uuid',
    format: 'uuid',
  })
  @IsUUID('4', { message: 'Room ID must be a valid UUID' })
  @IsString({ message: 'Room ID must be a string' })
  roomId: string;

  @ApiProperty({
    description: 'Guest ID',
    example: 'uuid',
    format: 'uuid',
  })
  @IsUUID('4', { message: 'Guest ID must be a valid UUID' })
  @IsString({ message: 'Guest ID must be a string' })
  guestId: string;

  @ApiProperty({
    description: 'Check-in date and time',
    example: '2024-01-15T14:00:00Z',
    format: 'date-time',
  })
  @IsDateString({}, { message: 'Check-in must be a valid date string' })
  checkIn: string;

  @ApiProperty({
    description: 'Check-out date and time',
    example: '2024-01-17T12:00:00Z',
    format: 'date-time',
  })
  @IsDateString({}, { message: 'Check-out must be a valid date string' })
  checkOut: string;

  @ApiProperty({
    description: 'Number of adults',
    example: 2,
    minimum: 1,
    maximum: 10,
  })
  @IsInt({ message: 'Adults must be an integer' })
  @Min(1, { message: 'Adults must be at least 1' })
  @Max(10, { message: 'Adults cannot exceed 10' })
  @Type(() => Number)
  adults: number;

  @ApiProperty({
    description: 'Number of children',
    example: 1,
    minimum: 0,
    maximum: 10,
    required: false,
  })
  @IsOptional()
  @IsInt({ message: 'Children must be an integer' })
  @Min(0, { message: 'Children cannot be negative' })
  @Max(10, { message: 'Children cannot exceed 10' })
  @Type(() => Number)
  children?: number;

  @ApiProperty({
    description: 'Total amount for the booking',
    example: 299.99,
    minimum: 0,
  })
  @IsNumber({}, { message: 'Total amount must be a number' })
  @Min(0, { message: 'Total amount cannot be negative' })
  @Type(() => Number)
  totalAmount: number;

  @ApiProperty({
    description: 'Currency code',
    example: 'BRL',
    default: 'BRL',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'Currency must be a string' })
  currency?: string;

  @ApiProperty({
    description: 'Additional notes for the booking',
    example: 'Late check-in requested',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'Notes must be a string' })
  notes?: string;
}
