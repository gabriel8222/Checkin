import { IsString, IsOptional, IsArray, IsObject } from 'class-validator';

export class CreateProfileDto {
  @IsString()
  guestId: string;

  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  interests?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  dietaryRestrictions?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  accessibilityNeeds?: string[];

  @IsOptional()
  @IsString()
  specialRequests?: string;

  @IsOptional()
  @IsObject()
  socialMedia?: Record<string, any>;

  @IsOptional()
  @IsObject()
  preferences?: Record<string, any>;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}



