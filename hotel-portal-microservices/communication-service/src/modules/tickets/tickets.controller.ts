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
import { TicketsService } from './tickets.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { TicketStatus, TicketPriority } from '@prisma/client';

@Controller('tickets')
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createTicketDto: CreateTicketDto) {
    return this.ticketsService.create(createTicketDto);
  }

  @Get()
  findAll(
    @Query('hotelId') hotelId?: string,
    @Query('guestId') guestId?: string,
    @Query('category') category?: string,
    @Query('status') status?: TicketStatus,
    @Query('priority') priority?: TicketPriority,
    @Query('assignedTo') assignedTo?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.ticketsService.findAll({
      hotelId,
      guestId,
      category,
      status,
      priority,
      assignedTo,
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
    });
  }

  @Get('stats')
  getStats(@Query('hotelId') hotelId?: string) {
    return this.ticketsService.getTicketStats(hotelId);
  }

  @Get('assigned/:userId')
  getAssignedTickets(@Param('userId') userId: string) {
    return this.ticketsService.getAssignedTickets(userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.ticketsService.findById(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateTicketDto: UpdateTicketDto,
    @Query('userId') userId: string,
  ) {
    return this.ticketsService.update(id, updateTicketDto, userId);
  }

  @Patch(':id/assign')
  assignTicket(
    @Param('id') id: string,
    @Body('assignedTo') assignedTo: string,
    @Query('userId') userId: string,
  ) {
    return this.ticketsService.assignTicket(id, assignedTo, userId);
  }

  @Patch(':id/status')
  changeStatus(
    @Param('id') id: string,
    @Body('status') status: TicketStatus,
    @Query('userId') userId: string,
  ) {
    return this.ticketsService.changeStatus(id, status, userId);
  }

  @Patch(':id/priority')
  changePriority(
    @Param('id') id: string,
    @Body('priority') priority: TicketPriority,
    @Query('userId') userId: string,
  ) {
    return this.ticketsService.changePriority(id, priority, userId);
  }

  @Delete(':id')
  remove(
    @Param('id') id: string,
    @Query('userId') userId: string,
  ) {
    return this.ticketsService.remove(id, userId);
  }
}



