import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RejectBookingDto {
  @ApiProperty({
    description: 'ID do usuário que está rejeitando a reserva',
    example: 'user-123',
  })
  @IsString()
  @IsNotEmpty()
  rejectedBy: string;

  @ApiProperty({
    description: 'Motivo da rejeição da reserva',
    example: 'Quarto não disponível para as datas solicitadas',
  })
  @IsString()
  @IsNotEmpty()
  rejectionReason: string;
}