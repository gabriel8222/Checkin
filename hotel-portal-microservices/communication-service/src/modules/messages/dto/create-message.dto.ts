import { IsString, IsOptional, IsEnum, IsObject } from 'class-validator';
import { SenderType, MessageType, Channel } from '@prisma/client';

export class CreateMessageDto {
  @IsString()
  ticketId: string;

  @IsString()
  senderId: string;

  @IsEnum(SenderType)
  senderType: SenderType;

  @IsString()
  content: string;

  @IsOptional()
  @IsEnum(MessageType)
  messageType?: MessageType;

  @IsOptional()
  @IsEnum(Channel)
  channel?: Channel;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}



