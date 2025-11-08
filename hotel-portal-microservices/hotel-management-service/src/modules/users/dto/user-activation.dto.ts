import { IsString, IsEmail, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UserActivationDto {
  @ApiProperty({
    description: 'User email address',
    example: 'john.doe@hotel.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Activation token',
    example: 'abc123def456',
  })
  @IsString()
  token: string;

  @ApiProperty({
    description: 'New password for the user',
    example: 'NewSecurePassword123!',
    minLength: 8,
  })
  @IsString()
  @MinLength(8)
  newPassword: string;
}




