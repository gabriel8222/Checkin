import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { RoomsService } from './rooms.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('rooms')
@Controller('rooms')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class RoomsController {
  private readonly logger = new Logger(RoomsController.name);

  constructor(private readonly roomsService: RoomsService) {}

  @Post()
  @ApiOperation({ 
    summary: 'Create room',
    description: 'Creates a new room with automatic key code generation'
  })
  @ApiResponse({
    status: 201,
    description: 'Room created successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid data' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async create(
    @Body() createRoomDto: CreateRoomDto,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Room creation attempt by user: ${user?.email || 'unknown'}`);
    return this.roomsService.create(createRoomDto);
  }

  @Get()
  @ApiOperation({ 
    summary: 'Get rooms',
    description: 'Retrieves all rooms with pagination and filters'
  })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Search term' })
  @ApiQuery({ name: 'type', required: false, type: String, description: 'Filter by room type' })
  @ApiQuery({ name: 'isActive', required: false, type: String, description: 'Filter by active status' })
  @ApiResponse({
    status: 200,
    description: 'Rooms retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('type') type?: string,
    @Query('isActive') isActive?: string,
    @CurrentUser() user?: any,
  ) {
    this.logger.log(`Rooms list requested by user: ${user?.email || 'unknown'}`);
    return this.roomsService.findAll(page, limit, { search, type, isActive });
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Get room by ID',
    description: 'Retrieves a specific room by ID with recent bookings'
  })
  @ApiResponse({
    status: 200,
    description: 'Room retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Room not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Room details requested for ID: ${id} by user: ${user?.email || 'unknown'}`);
    return this.roomsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ 
    summary: 'Update room',
    description: 'Updates a specific room. Key code is automatically updated if room number changes'
  })
  @ApiResponse({
    status: 200,
    description: 'Room updated successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid data' })
  @ApiResponse({ status: 404, description: 'Room not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async update(
    @Param('id') id: string,
    @Body() updateRoomDto: UpdateRoomDto,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Room update attempt for ID: ${id} by user: ${user?.email || 'unknown'}`);
    return this.roomsService.update(id, updateRoomDto);
  }

  @Delete(':id')
  @ApiOperation({ 
    summary: 'Delete room',
    description: 'Deletes a specific room'
  })
  @ApiResponse({
    status: 200,
    description: 'Room deleted successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Room has active bookings' })
  @ApiResponse({ status: 404, description: 'Room not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async remove(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Room deletion attempt for ID: ${id} by user: ${user?.email || 'unknown'}`);
    return this.roomsService.remove(id);
  }

  @Get(':id/availability')
  @ApiOperation({ 
    summary: 'Check room availability',
    description: 'Checks if a room is available for specific dates'
  })
  @ApiQuery({ name: 'checkIn', required: true, type: String, description: 'Check-in date (ISO string)' })
  @ApiQuery({ name: 'checkOut', required: true, type: String, description: 'Check-out date (ISO string)' })
  @ApiResponse({
    status: 200,
    description: 'Room availability checked successfully',
  })
  @ApiResponse({ status: 404, description: 'Room not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async getRoomAvailability(
    @Param('id') id: string,
    @Query('checkIn') checkIn: string,
    @Query('checkOut') checkOut: string,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Room availability check for ID: ${id} by user: ${user?.email || 'unknown'}`);
    return this.roomsService.getRoomAvailability(id, checkIn, checkOut);
  }

  @Get('by-type/:roomTypeId')
  @ApiOperation({ 
    summary: 'Get rooms by type',
    description: 'Retrieves all active rooms of a specific type'
  })
  @ApiResponse({
    status: 200,
    description: 'Rooms retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async getRoomsByType(
    @Param('roomTypeId') roomTypeId: string,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Rooms by type requested for type ID: ${roomTypeId} by user: ${user?.email || 'unknown'}`);
    return this.roomsService.getRoomsByType(roomTypeId);
  }
}
