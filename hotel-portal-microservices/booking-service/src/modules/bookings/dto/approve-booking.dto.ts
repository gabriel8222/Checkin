import { IsString, IsOptional, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ApproveBookingDto {
  @ApiProperty({
    description: 'ID do usuário que está aprovando a reserva',
    example: 'user-123',
  })
  @IsString()
  @IsNotEmpty()
  approvedBy: string;

  @ApiProperty({
    description: 'Observações sobre a aprovação',
    example: 'Reserva aprovada após verificação de disponibilidade',
    required: false,
  })
  @IsString()
  @IsOptional()
  notes?: string;
}