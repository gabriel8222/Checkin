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
  Logger,
} from '@nestjs/common';
import { ConsumptionsService } from '../services/consumptions.service';
import { CreateConsumptionDto } from '../dto/create-consumption.dto';
import { UpdateConsumptionDto } from '../dto/update-consumption.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { ConsumptionEntity } from '../entities/consumption.entity';

@ApiBearerAuth('JWT-auth')
@ApiTags('consumptions')
@Controller('consumptions')
export class ConsumptionsController {
  private readonly logger = new Logger(ConsumptionsController.name);

  constructor(private readonly consumptionsService: ConsumptionsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new consumption' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The consumption has been successfully created.',
    type: ConsumptionEntity,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data.',
  })
  async create(@Body() createConsumptionDto: CreateConsumptionDto): Promise<ConsumptionEntity> {
    this.logger.log(`Creating consumption for booking: ${createConsumptionDto.bookingId}`);
    return this.consumptionsService.create(createConsumptionDto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve all consumptions with pagination' })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved consumptions.',
    type: [ConsumptionEntity],
  })
  async findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ): Promise<{ data: ConsumptionEntity[]; meta: any }> {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 10;
    
    this.logger.log(`Retrieving all consumptions (page: ${pageNum}, limit: ${limitNum})`);
    return this.consumptionsService.findAll(pageNum, limitNum);
  }

  @Get('booking/:bookingId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve consumptions by booking ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved consumptions for booking.',
    type: [ConsumptionEntity],
  })
  async findByBookingId(@Param('bookingId') bookingId: string): Promise<ConsumptionEntity[]> {
    this.logger.log(`Retrieving consumptions for booking: ${bookingId}`);
    return this.consumptionsService.findByBookingId(bookingId);
  }

  @Get('guest/:guestId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve consumptions by guest ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved consumptions for guest.',
    type: [ConsumptionEntity],
  })
  async findByGuestId(@Param('guestId') guestId: string): Promise<ConsumptionEntity[]> {
    this.logger.log(`Retrieving consumptions for guest: ${guestId}`);
    return this.consumptionsService.findByGuestId(guestId);
  }

  @Get('hotel/:hotelId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve consumptions by hotel ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved consumptions for hotel.',
    type: [ConsumptionEntity],
  })
  async findByHotelId(@Param('hotelId') hotelId: string): Promise<ConsumptionEntity[]> {
    this.logger.log(`Retrieving consumptions for hotel: ${hotelId}`);
    return this.consumptionsService.findByHotelId(hotelId);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve a consumption by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved consumption.',
    type: ConsumptionEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Consumption not found.',
  })
  async findOne(@Param('id') id: string): Promise<ConsumptionEntity> {
    this.logger.log(`Retrieving consumption with ID: ${id}`);
    return this.consumptionsService.findOne(id);
  }

  @Get('booking/:bookingId/total')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get total consumption amount by booking ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved total amount.',
    schema: {
      type: 'object',
      properties: {
        total: { type: 'number', example: 150.75 },
        currency: { type: 'string', example: 'BRL' },
      },
    },
  })
  async getTotalByBooking(@Param('bookingId') bookingId: string): Promise<{ total: number; currency: string }> {
    this.logger.log(`Calculating total for booking: ${bookingId}`);
    return this.consumptionsService.getTotalByBooking(bookingId);
  }

  @Get('guest/:guestId/total')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get total consumption amount by guest ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved total amount.',
    schema: {
      type: 'object',
      properties: {
        total: { type: 'number', example: 300.50 },
        currency: { type: 'string', example: 'BRL' },
      },
    },
  })
  async getTotalByGuest(@Param('guestId') guestId: string): Promise<{ total: number; currency: string }> {
    this.logger.log(`Calculating total for guest: ${guestId}`);
    return this.consumptionsService.getTotalByGuest(guestId);
  }

  @Get('hotel/:hotelId/total')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get total consumption amount by hotel ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved total amount.',
    schema: {
      type: 'object',
      properties: {
        total: { type: 'number', example: 1500.25 },
        currency: { type: 'string', example: 'BRL' },
      },
    },
  })
  async getTotalByHotel(@Param('hotelId') hotelId: string): Promise<{ total: number; currency: string }> {
    this.logger.log(`Calculating total for hotel: ${hotelId}`);
    return this.consumptionsService.getTotalByHotel(hotelId);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update a consumption by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The consumption has been successfully updated.',
    type: ConsumptionEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Consumption not found.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data.',
  })
  async update(
    @Param('id') id: string,
    @Body() updateConsumptionDto: UpdateConsumptionDto,
  ): Promise<ConsumptionEntity> {
    this.logger.log(`Updating consumption with ID: ${id}`);
    return this.consumptionsService.update(id, updateConsumptionDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a consumption by ID' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'The consumption has been successfully deleted.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Consumption not found.',
  })
  async remove(@Param('id') id: string): Promise<void> {
    this.logger.log(`Deleting consumption with ID: ${id}`);
    await this.consumptionsService.remove(id);
  }
}



