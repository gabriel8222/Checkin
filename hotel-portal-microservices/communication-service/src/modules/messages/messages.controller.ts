import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';
import { MessageType, Channel } from '@prisma/client';

@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createMessageDto: CreateMessageDto) {
    return this.messagesService.create(createMessageDto);
  }

  @Get()
  findAll(
    @Query('ticketId') ticketId?: string,
    @Query('senderId') senderId?: string,
    @Query('senderType') senderType?: string,
    @Query('messageType') messageType?: MessageType,
    @Query('channel') channel?: Channel,
    @Query('isRead') isRead?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.messagesService.findAll({
      ticketId,
      senderId,
      senderType,
      messageType,
      channel,
      isRead: isRead ? isRead === 'true' : undefined,
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
    });
  }

  @Get('stats')
  getStats(@Query('hotelId') hotelId?: string) {
    return this.messagesService.getMessageStats(hotelId);
  }

  @Get('recent')
  getRecentMessages(@Query('limit') limit?: string) {
    return this.messagesService.getRecentMessages(
      limit ? parseInt(limit) : 20,
    );
  }

  @Get('search')
  searchMessages(
    @Query('q') query: string,
    @Query('ticketId') ticketId?: string,
    @Query('senderId') senderId?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.messagesService.searchMessages(query, {
      ticketId,
      senderId,
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
    });
  }

  @Get('unread/count')
  getUnreadCount(
    @Query('userId') userId: string,
    @Query('ticketId') ticketId?: string,
  ) {
    return this.messagesService.getUnreadMessagesCount(userId, ticketId);
  }

  @Get('ticket/:ticketId')
  findByTicketId(
    @Param('ticketId') ticketId: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.messagesService.findByTicketId(
      ticketId,
      limit ? parseInt(limit) : undefined,
      offset ? parseInt(offset) : undefined,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.messagesService.findById(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateMessageDto: UpdateMessageDto) {
    return this.messagesService.update(id, updateMessageDto);
  }

  @Patch(':id/read')
  markAsRead(@Param('id') id: string) {
    return this.messagesService.markAsRead(id);
  }

  @Patch(':id/unread')
  markAsUnread(@Param('id') id: string) {
    return this.messagesService.markAsUnread(id);
  }

  @Patch('ticket/:ticketId/read')
  markTicketMessagesAsRead(
    @Param('ticketId') ticketId: string,
    @Query('userId') userId: string,
  ) {
    return this.messagesService.markTicketMessagesAsRead(ticketId, userId);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.messagesService.remove(id);
  }
}



