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
import { RoomTypesService } from './room-types.service';
import { CreateRoomTypeDto } from './dto/create-room-type.dto';
import { UpdateRoomTypeDto } from './dto/update-room-type.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('room-types')
@Controller('room-types')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class RoomTypesController {
  private readonly logger = new Logger(RoomTypesController.name);

  constructor(private readonly roomTypesService: RoomTypesService) {}

  @Post()
  @ApiOperation({ 
    summary: 'Create room type',
    description: 'Creates a new room type'
  })
  @ApiResponse({
    status: 201,
    description: 'Room type created successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid data' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async create(
    @Body() createRoomTypeDto: CreateRoomTypeDto,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Room type creation attempt by user: ${user?.email || 'unknown'}`);
    return this.roomTypesService.create(createRoomTypeDto);
  }

  @Get()
  @ApiOperation({ 
    summary: 'Get room types',
    description: 'Retrieves all room types with pagination and filters'
  })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Search term' })
  @ApiQuery({ name: 'isActive', required: false, type: String, description: 'Filter by active status' })
  @ApiResponse({
    status: 200,
    description: 'Room types retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('isActive') isActive?: string,
    @CurrentUser() user?: any,
  ) {
    this.logger.log(`Room types list requested by user: ${user?.email || 'unknown'}`);
    return this.roomTypesService.findAll(page, limit, { search, isActive });
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Get room type by ID',
    description: 'Retrieves a specific room type by ID'
  })
  @ApiResponse({
    status: 200,
    description: 'Room type retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Room type not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Room type details requested for ID: ${id} by user: ${user?.email || 'unknown'}`);
    return this.roomTypesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ 
    summary: 'Update room type',
    description: 'Updates a specific room type'
  })
  @ApiResponse({
    status: 200,
    description: 'Room type updated successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid data' })
  @ApiResponse({ status: 404, description: 'Room type not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async update(
    @Param('id') id: string,
    @Body() updateRoomTypeDto: UpdateRoomTypeDto,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Room type update attempt for ID: ${id} by user: ${user?.email || 'unknown'}`);
    return this.roomTypesService.update(id, updateRoomTypeDto);
  }

  @Delete(':id')
  @ApiOperation({ 
    summary: 'Delete room type',
    description: 'Deletes a specific room type'
  })
  @ApiResponse({
    status: 200,
    description: 'Room type deleted successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Room type has associated rooms' })
  @ApiResponse({ status: 404, description: 'Room type not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async remove(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Room type deletion attempt for ID: ${id} by user: ${user?.email || 'unknown'}`);
    return this.roomTypesService.remove(id);
  }
}
