/**
 * DTOs para operações do Totem
 */
import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CheckInRequestDto {
  @ApiProperty({ description: 'ID da sessão' })
  @IsString()
  @IsNotEmpty()
  sessionId: string;

  @ApiProperty({ description: 'ID do hotel' })
  @IsString()
  @IsNotEmpty()
  hotelId: string;

  @ApiProperty({ description: 'ID do totem' })
  @IsString()
  @IsNotEmpty()
  totemId: string;

  @ApiProperty({ description: 'Código da reserva' })
  @IsString()
  @IsNotEmpty()
  reservationCode: string;

  @ApiPropertyOptional({ description: 'CPF do hóspede' })
  @IsString()
  @IsOptional()
  cpf?: string;

  @ApiProperty({ description: 'Primeira foto capturada (Base64)' })
  @IsString()
  @IsNotEmpty()
  capturedPhoto1: string;

  @ApiProperty({ description: 'Segunda foto capturada (Base64)' })
  @IsString()
  @IsNotEmpty()
  capturedPhoto2: string;
}

export class CheckOutRequestDto {
  @ApiProperty({ description: 'ID da sessão' })
  @IsString()
  @IsNotEmpty()
  sessionId: string;

  @ApiProperty({ description: 'ID do hotel' })
  @IsString()
  @IsNotEmpty()
  hotelId: string;

  @ApiProperty({ description: 'ID do totem' })
  @IsString()
  @IsNotEmpty()
  totemId: string;

  @ApiProperty({ description: 'Código da reserva' })
  @IsString()
  @IsNotEmpty()
  reservationCode: string;

  @ApiPropertyOptional({ description: 'CPF do hóspede' })
  @IsString()
  @IsOptional()
  cpf?: string;

  @ApiProperty({ description: 'Primeira foto capturada (Base64)' })
  @IsString()
  @IsNotEmpty()
  capturedPhoto1: string;

  @ApiProperty({ description: 'Segunda foto capturada (Base64)' })
  @IsString()
  @IsNotEmpty()
  capturedPhoto2: string;

  @ApiProperty({ description: 'Deseja imprimir nota fiscal' })
  @IsBoolean()
  printInvoice: boolean;
}

export class GetBookingDataDto {
  @ApiProperty({ description: 'Código da reserva' })
  @IsString()
  @IsNotEmpty()
  reservationCode: string;

  @ApiPropertyOptional({ description: 'CPF do hóspede' })
  @IsString()
  @IsOptional()
  cpf?: string;
}


