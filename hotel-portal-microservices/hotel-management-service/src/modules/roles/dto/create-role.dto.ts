import { IsString, IsArray, IsOptional, IsBoolean, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRoleDto {
  @ApiProperty({
    description: 'Role name',
    example: 'receptionist',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Role display name',
    example: 'Receptionist',
  })
  @IsString()
  displayName: string;

  @ApiProperty({
    description: 'Role description',
    example: 'Front desk receptionist with guest services responsibilities',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Role permissions',
    example: ['read:bookings', 'write:guests', 'read:payments'],
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  permissions?: string[];

  @ApiProperty({
    description: 'Role level (higher number = higher authority)',
    example: 5,
    required: false,
  })
  @IsOptional()
  level?: number;

  @ApiProperty({
    description: 'Role department',
    example: 'front-desk',
    required: false,
  })
  @IsOptional()
  @IsString()
  department?: string;

  @ApiProperty({
    description: 'Role active status',
    example: true,
    required: false,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    description: 'Role metadata',
    example: { color: '#3B82F6', icon: 'user' },
    required: false,
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}



