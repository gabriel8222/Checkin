import { IsString, IsOptional, IsNumber, IsBoolean, IsInt, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateItemDto {
  @ApiProperty({
    description: 'Category ID',
    example: 'uuid-string',
  })
  @IsString()
  categoryId: string;

  @ApiProperty({
    description: 'Item name',
    example: 'Café Expresso',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Item description',
    example: 'Café expresso tradicional',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Unit price',
    example: 8.50,
  })
  @IsNumber()
  unitPrice: number;

  @ApiProperty({
    description: 'Currency',
    example: 'BRL',
    default: 'BRL',
  })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiProperty({
    description: 'Unit of measurement',
    example: 'unidade',
    default: 'unidade',
  })
  @IsOptional()
  @IsString()
  unit?: string;

  @ApiProperty({
    description: 'Item active status',
    example: true,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    description: 'Sort order for display',
    example: 1,
    default: 0,
  })
  @IsOptional()
  @IsInt()
  sortOrder?: number;

  @ApiProperty({
    description: 'Additional metadata',
    example: { ingredients: ['café', 'água'], allergens: [] },
    required: false,
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}



