import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  DefaultValuePipe,
  UseInterceptors,
  ClassSerializerInterceptor,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { GuestsService } from '../services/guests.service';
import { CreateGuestDto } from '../dto/create-guest.dto';
import { UpdateGuestDto } from '../dto/update-guest.dto';
import { GuestEntity } from '../entities/guest.entity';

@ApiTags('guests')
@Controller('guests')
@UseInterceptors(ClassSerializerInterceptor)
export class GuestsController {
  constructor(private readonly guestsService: GuestsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new guest' })
  @ApiResponse({
    status: 201,
    description: 'Guest created successfully',
    type: GuestEntity,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async create(@Body() createGuestDto: CreateGuestDto): Promise<GuestEntity> {
    return this.guestsService.create(createGuestDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all guests with pagination and search' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Search term' })
  @ApiResponse({
    status: 200,
    description: 'Guests retrieved successfully',
  })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('search') search?: string,
  ) {
    return this.guestsService.findAll(page, limit, search);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a guest by ID' })
  @ApiParam({ name: 'id', description: 'Guest ID' })
  @ApiResponse({
    status: 200,
    description: 'Guest retrieved successfully',
    type: GuestEntity,
  })
  @ApiResponse({ status: 404, description: 'Guest not found' })
  async findOne(@Param('id') id: string): Promise<GuestEntity> {
    return this.guestsService.findOne(id);
  }

  @Get('email/:email')
  @ApiOperation({ summary: 'Get a guest by email' })
  @ApiParam({ name: 'email', description: 'Guest email' })
  @ApiResponse({
    status: 200,
    description: 'Guest retrieved successfully',
    type: GuestEntity,
  })
  @ApiResponse({ status: 404, description: 'Guest not found' })
  async findByEmail(@Param('email') email: string): Promise<GuestEntity | null> {
    return this.guestsService.findByEmail(email);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a guest' })
  @ApiParam({ name: 'id', description: 'Guest ID' })
  @ApiResponse({
    status: 200,
    description: 'Guest updated successfully',
    type: GuestEntity,
  })
  @ApiResponse({ status: 404, description: 'Guest not found' })
  async update(
    @Param('id') id: string,
    @Body() updateGuestDto: UpdateGuestDto,
  ): Promise<GuestEntity> {
    return this.guestsService.update(id, updateGuestDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a guest' })
  @ApiParam({ name: 'id', description: 'Guest ID' })
  @ApiResponse({
    status: 200,
    description: 'Guest deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Guest not found' })
  async remove(@Param('id') id: string) {
    return this.guestsService.remove(id);
  }

  @Patch(':id/verify')
  @ApiOperation({ summary: 'Verify a guest' })
  @ApiParam({ name: 'id', description: 'Guest ID' })
  @ApiResponse({
    status: 200,
    description: 'Guest verified successfully',
    type: GuestEntity,
  })
  @ApiResponse({ status: 404, description: 'Guest not found' })
  async verify(@Param('id') id: string): Promise<GuestEntity> {
    return this.guestsService.verify(id);
  }

  @Patch(':id/last-login')
  @ApiOperation({ summary: 'Update last login timestamp' })
  @ApiParam({ name: 'id', description: 'Guest ID' })
  @ApiResponse({
    status: 200,
    description: 'Last login updated successfully',
  })
  @ApiResponse({ status: 404, description: 'Guest not found' })
  async updateLastLogin(@Param('id') id: string) {
    await this.guestsService.updateLastLogin(id);
    return { message: 'Last login updated successfully' };
  }
}



