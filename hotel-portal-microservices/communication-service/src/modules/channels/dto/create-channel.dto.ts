import { IsString, IsOptional, IsBoolean, IsObject } from 'class-validator';

export class CreateChannelDto {
  @IsString()
  name: string;

  @IsString()
  displayName: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsObject()
  config?: Record<string, any>;
}


