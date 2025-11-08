import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsArray, IsBoolean, IsOptional, Min, Max } from 'class-validator';

export class CreateRoomTypeDto {
  @ApiProperty({ description: 'Nome do tipo de quarto', example: 'Standard' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Descrição do tipo de quarto', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Capacidade base do tipo de quarto', example: 2 })
  @IsNumber()
  @Min(1)
  @Max(10)
  baseCapacity: number;

  @ApiProperty({ description: 'Preço base do tipo de quarto', example: 150.0 })
  @IsNumber()
  @Min(0)
  basePrice: number;

  @ApiProperty({ 
    description: 'Comodidades do tipo de quarto', 
    example: ['Wi-Fi', 'TV', 'Ar condicionado'],
    type: [String]
  })
  @IsArray()
  @IsString({ each: true })
  amenities: string[];

  @ApiProperty({ 
    description: 'Serviços do tipo de quarto', 
    example: ['Serviço de quarto', 'Lavanderia'],
    type: [String]
  })
  @IsArray()
  @IsString({ each: true })
  services: string[];

  @ApiProperty({ description: 'Se o tipo de quarto está ativo', example: true })
  @IsBoolean()
  isActive: boolean;
}
