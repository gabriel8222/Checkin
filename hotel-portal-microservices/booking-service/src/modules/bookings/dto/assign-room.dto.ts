import { IsUUID, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignRoomDto {
  @ApiProperty({
    description: 'Room ID to assign',
    example: 'uuid',
    format: 'uuid',
  })
  @IsUUID('4', { message: 'Room ID must be a valid UUID' })
  @IsString({ message: 'Room ID must be a string' })
  roomId: string;
}
