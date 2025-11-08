import { IsString, IsNumber, IsEnum, IsOptional, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum TransactionType {
  receita = 'receita',
  despesa = 'despesa',
}

export enum TransactionCategory {
  hospedagem = 'hospedagem',
  consumos = 'consumos',
  servicos = 'servicos',
  manutencao = 'manutencao',
  marketing = 'marketing',
  outros = 'outros',
}

export enum TransactionStatus {
  pendente = 'pendente',
  confirmado = 'confirmado',
  pago = 'pago',
  cancelado = 'cancelado',
}

export class CreateTransactionDto {
  @ApiProperty({ description: 'Hotel ID' })
  @IsString()
  hotelId: string;

  @ApiPropertyOptional({ description: 'Hospedagem ID' })
  @IsOptional()
  @IsString()
  hospedagemId?: string;

  @ApiPropertyOptional({ description: 'Payment Transaction ID' })
  @IsOptional()
  @IsString()
  paymentTransactionId?: string;

  @ApiProperty({ enum: TransactionType, description: 'Transaction type' })
  @IsEnum(TransactionType)
  tipo: TransactionType;

  @ApiProperty({ enum: TransactionCategory, description: 'Transaction category' })
  @IsEnum(TransactionCategory)
  categoria: TransactionCategory;

  @ApiProperty({ description: 'Description' })
  @IsString()
  descricao: string;

  @ApiProperty({ description: 'Amount' })
  @IsNumber()
  valor: number;

  @ApiPropertyOptional({ description: 'Currency', default: 'BRL' })
  @IsOptional()
  @IsString()
  moeda?: string;

  @ApiPropertyOptional({ description: 'Payment method' })
  @IsOptional()
  @IsString()
  formaPagamento?: string;

  @ApiPropertyOptional({ enum: TransactionStatus, description: 'Status', default: 'pendente' })
  @IsOptional()
  @IsEnum(TransactionStatus)
  status?: TransactionStatus;

  @ApiPropertyOptional({ description: 'Transaction date' })
  @IsOptional()
  @IsDateString()
  dataTransacao?: string;
}

export class UpdateTransactionDto {
  @ApiPropertyOptional({ enum: TransactionType, description: 'Transaction type' })
  @IsOptional()
  @IsEnum(TransactionType)
  tipo?: TransactionType;

  @ApiPropertyOptional({ enum: TransactionCategory, description: 'Transaction category' })
  @IsOptional()
  @IsEnum(TransactionCategory)
  categoria?: TransactionCategory;

  @ApiPropertyOptional({ description: 'Description' })
  @IsOptional()
  @IsString()
  descricao?: string;

  @ApiPropertyOptional({ description: 'Amount' })
  @IsOptional()
  @IsNumber()
  valor?: number;

  @ApiPropertyOptional({ description: 'Payment method' })
  @IsOptional()
  @IsString()
  formaPagamento?: string;

  @ApiPropertyOptional({ enum: TransactionStatus, description: 'Status' })
  @IsOptional()
  @IsEnum(TransactionStatus)
  status?: TransactionStatus;

  @ApiPropertyOptional({ description: 'Payment date' })
  @IsOptional()
  @IsDateString()
  dataPagamento?: string;
}














