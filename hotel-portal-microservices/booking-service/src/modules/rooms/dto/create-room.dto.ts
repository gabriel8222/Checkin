import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsArray, IsBoolean, IsOptional, Min, Max } from 'class-validator';

export class CreateRoomDto {
  @ApiProperty({ description: 'ID do hotel', example: 'hotel-123' })
  @IsString()
  hotelId: string;

  @ApiProperty({ description: 'ID do tipo de quarto', required: false, example: 'room-type-123' })
  @IsOptional()
  @IsString()
  roomTypeId?: string;

  @ApiProperty({ description: 'Número do quarto', example: '101' })
  @IsString()
  number: string;

  @ApiProperty({ description: 'Tipo do quarto', example: 'Standard' })
  @IsString()
  type: string;

  @ApiProperty({ description: 'Capacidade do quarto', example: 2 })
  @IsNumber()
  @Min(1)
  @Max(10)
  capacity: number;

  @ApiProperty({ description: 'Preço do quarto', example: 150.0 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ description: 'Descrição do quarto', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ 
    description: 'Comodidades do quarto', 
    example: ['Wi-Fi', 'TV', 'Ar condicionado'],
    type: [String]
  })
  @IsArray()
  @IsString({ each: true })
  amenities: string[];

  @ApiProperty({ description: 'Se o quarto está ativo', example: true })
  @IsBoolean()
  isActive: boolean;

  @ApiProperty({ description: 'Código da chave do quarto', required: false, example: 'KEY-101-2024' })
  @IsOptional()
  @IsString()
  keyCode?: string;
}
