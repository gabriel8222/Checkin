import { IsString, IsOptional, IsEnum, IsBoolean, IsObject } from 'class-validator';
import { PreferenceCategory } from '@prisma/client';

export class CreatePreferenceDto {
  @IsString()
  guestId: string;

  @IsEnum(PreferenceCategory)
  category: PreferenceCategory;

  @IsString()
  key: string;

  @IsString()
  value: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}



