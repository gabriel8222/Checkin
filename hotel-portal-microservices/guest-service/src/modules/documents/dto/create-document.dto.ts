import { IsString, IsOptional, IsEnum, IsDateString, IsObject } from 'class-validator';
import { DocumentType } from '@prisma/client';

export class CreateDocumentDto {
  @IsString()
  guestId: string;

  @IsEnum(DocumentType)
  type: DocumentType;

  @IsString()
  number: string;

  @IsString()
  issuingCountry: string;

  @IsOptional()
  @IsDateString()
  issuingDate?: Date;

  @IsOptional()
  @IsDateString()
  expiryDate?: Date;

  @IsOptional()
  @IsString()
  filePath?: string;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}



