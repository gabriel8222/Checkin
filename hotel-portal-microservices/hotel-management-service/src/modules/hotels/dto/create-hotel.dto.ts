import { IsString, IsEmail, IsBoolean, IsOptional, IsObject, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateHotelDto {
  @ApiProperty({
    description: 'Hotel name',
    example: 'Grand Hotel Plaza',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Hotel CNPJ',
    example: '12.345.678/0001-90',
  })
  @IsString()
  cnpj: string;

  @ApiProperty({
    description: 'Hotel address',
    example: '123 Main Street, Downtown',
  })
  @IsString()
  address: string;

  @ApiProperty({
    description: 'Hotel city',
    example: 'São Paulo',
  })
  @IsString()
  city: string;

  @ApiProperty({
    description: 'Hotel state',
    example: 'SP',
  })
  @IsString()
  state: string;

  @ApiProperty({
    description: 'Hotel ZIP code',
    example: '01234-567',
  })
  @IsString()
  zipCode: string;

  @ApiProperty({
    description: 'Hotel phone number',
    example: '+55 11 1234-5678',
  })
  @IsString()
  phone: string;

  @ApiProperty({
    description: 'Hotel email address',
    example: 'contact@grandhotelplaza.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Hotel description',
    example: 'Luxury hotel in the heart of the city',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Hotel website',
    example: 'https://www.grandhotelplaza.com',
    required: false,
  })
  @IsOptional()
  @IsString()
  website?: string;

  @ApiProperty({
    description: 'Hotel amenities',
    example: ['WiFi', 'Pool', 'Gym', 'Spa'],
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  amenities?: string[];

  @ApiProperty({
    description: 'Hotel rating',
    example: 4.5,
    required: false,
  })
  @IsOptional()
  rating?: number;

  @ApiProperty({
    description: 'Hotel configuration settings',
    example: { checkInTime: '15:00', checkOutTime: '12:00' },
    required: false,
  })
  @IsOptional()
  @IsObject()
  config?: Record<string, any>;

  @ApiProperty({
    description: 'Hotel active status',
    example: true,
    required: false,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    description: 'Additional metadata',
    example: { theme: 'modern', style: 'business' },
    required: false,
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}



