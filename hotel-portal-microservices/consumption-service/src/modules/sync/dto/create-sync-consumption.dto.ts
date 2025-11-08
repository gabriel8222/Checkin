import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsEnum, Min, IsUUID, IsDateString } from 'class-validator';

export class CreateSyncConsumptionDto {
  @ApiProperty({
    description: 'ID do hóspede que realizou o consumo',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: true
  })
  @IsString()
  @IsUUID()
  guestId: string;

  @ApiProperty({
    description: 'Nome do item consumido',
    example: 'Coca-Cola 350ml',
    required: true
  })
  @IsString()
  itemName: string;

  @ApiProperty({
    description: 'Quantidade consumida',
    example: 2,
    minimum: 1,
    required: true
  })
  @IsNumber()
  @Min(1)
  quantity: number;

  @ApiProperty({
    description: 'Preço unitário do item',
    example: 4.50,
    minimum: 0,
    required: true
  })
  @IsNumber()
  @Min(0)
  unitPrice: number;

  @ApiProperty({
    description: 'Preço total do consumo (unitPrice * quantity)',
    example: 9.00,
    minimum: 0,
    required: true
  })
  @IsNumber()
  @Min(0)
  totalPrice: number;

  @ApiProperty({
    description: 'ID da categoria do item',
    example: '123e4567-e89b-12d3-a456-426614174001',
    required: false
  })
  @IsOptional()
  @IsString()
  @IsUUID()
  categoryId?: string;

  @ApiProperty({
    description: 'Descrição adicional do consumo',
    example: 'Refrigerante gelado do minibar',
    required: false
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Status do consumo',
    enum: ['pending', 'confirmed', 'cancelled'],
    example: 'pending',
    required: false,
    default: 'pending'
  })
  @IsOptional()
  @IsEnum(['pending', 'confirmed', 'cancelled'])
  status?: 'pending' | 'confirmed' | 'cancelled';

  @ApiProperty({
    description: 'ID da reserva/hospedagem',
    example: '123e4567-e89b-12d3-a456-426614174002',
    required: false
  })
  @IsOptional()
  @IsString()
  @IsUUID()
  bookingId?: string;

  @ApiProperty({
    description: 'Número do quarto',
    example: '101',
    required: false
  })
  @IsOptional()
  @IsString()
  roomNumber?: string;

  @ApiProperty({
    description: 'Data e hora do consumo (ISO 8601)',
    example: '2025-01-15T14:30:00Z',
    required: false
  })
  @IsOptional()
  @IsDateString()
  consumedAt?: string;

  @ApiProperty({
    description: 'ID do funcionário que registrou o consumo',
    example: '123e4567-e89b-12d3-a456-426614174003',
    required: false
  })
  @IsOptional()
  @IsString()
  @IsUUID()
  registeredBy?: string;

  @ApiProperty({
    description: 'Observações adicionais',
    example: 'Consumo registrado via aplicativo móvel',
    required: false
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    description: 'Metadados adicionais (JSON)',
    example: { source: 'mobile_app', version: '1.0.0' },
    required: false
  })
  @IsOptional()
  metadata?: Record<string, any>;
}


