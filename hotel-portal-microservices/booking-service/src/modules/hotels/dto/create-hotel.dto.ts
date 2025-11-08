import { IsString, IsEmail, IsBoolean } from 'class-validator';

export class CreateHotelDto {
  @IsString()
  name: string;

  @IsString()
  cnpj: string;

  @IsString()
  address: string;

  @IsString()
  city: string;

  @IsString()
  state: string;

  @IsString()
  zipCode: string;

  @IsString()
  phone: string;

  @IsEmail()
  email: string;

  @IsBoolean()
  isActive?: boolean;
}



