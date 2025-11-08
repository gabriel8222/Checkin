import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateBookingStatusDto {
  @ApiProperty({ 
    description: 'New status for the booking',
    example: 'confirmed',
    enum: ['pending', 'confirmed', 'checked-in', 'checked-out', 'cancelled']
  })
  @IsString()
  @IsNotEmpty()
  status: string;

  @ApiProperty({ 
    description: 'Optional notes for the status change',
    example: 'Booking confirmed by manager',
    required: false
  })
  @IsString()
  @IsOptional()
  notes?: string;
}