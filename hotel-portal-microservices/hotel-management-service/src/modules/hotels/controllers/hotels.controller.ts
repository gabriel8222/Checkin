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
  UseGuards,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { HotelsService } from '../services/hotels.service';
import { CreateHotelDto } from '../dto/create-hotel.dto';
import { UpdateHotelDto } from '../dto/update-hotel.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { HotelEntity } from '../entities/hotel.entity';

@ApiBearerAuth('JWT-auth')
@ApiTags('hotels')
@Controller('hotels')
export class HotelsController {
  private readonly logger = new Logger(HotelsController.name);

  constructor(private readonly hotelsService: HotelsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new hotel' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The hotel has been successfully created.',
    type: HotelEntity,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data.',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized access.',
  })
  async create(@Body() createHotelDto: CreateHotelDto): Promise<HotelEntity> {
    this.logger.log(`Creating hotel: ${createHotelDto.name}`);
    return this.hotelsService.create(createHotelDto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve all hotels with pagination' })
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
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search query for hotel name, city, or description',
  })
  @ApiQuery({
    name: 'city',
    required: false,
    type: String,
    description: 'Filter by city',
  })
  @ApiQuery({
    name: 'state',
    required: false,
    type: String,
    description: 'Filter by state',
  })
  @ApiQuery({
    name: 'isActive',
    required: false,
    type: Boolean,
    description: 'Filter by active status',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved hotels.',
    type: [HotelEntity],
  })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('city') city?: string,
    @Query('state') state?: string,
    @Query('isActive') isActive?: boolean,
  ): Promise<{ data: HotelEntity[]; meta: any }> {
    this.logger.log(`Retrieving hotels (page: ${page}, limit: ${limit})`);

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { city: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (city) {
      where.city = { contains: city, mode: 'insensitive' };
    }

    if (state) {
      where.state = { contains: state, mode: 'insensitive' };
    }

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    return this.hotelsService.findAll(page, limit, where);
  }

  @Get('stats/overview')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get hotel statistics overview' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved hotel statistics.',
  })
  async getStats(): Promise<any> {
    this.logger.log('Getting hotel statistics overview');
    
    const [total, active, inactive] = await Promise.all([
      this.hotelsService.count({}),
      this.hotelsService.count({ isActive: true }),
      this.hotelsService.count({ isActive: false }),
    ]);

    return {
      total,
      active,
      inactive,
      growth: 0, // TODO: Calcular crescimento comparando com mês anterior
    };
  }

  @Get('search')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Search hotels by query' })
  @ApiQuery({
    name: 'q',
    required: true,
    type: String,
    description: 'Search query',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Maximum number of results',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved search results.',
    type: [HotelEntity],
  })
  async search(
    @Query('q') query: string,
    @Query('limit') limit: number = 10,
  ): Promise<HotelEntity[]> {
    this.logger.log(`Searching hotels with query: ${query}`);
    return this.hotelsService.searchHotels(query, limit);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve a hotel by ID' })
  @ApiParam({
    name: 'id',
    description: 'Hotel ID',
    example: 'uuid-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved hotel.',
    type: HotelEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Hotel not found.',
  })
  async findOne(@Param('id') id: string): Promise<HotelEntity> {
    this.logger.log(`Retrieving hotel with ID: ${id}`);
    return this.hotelsService.findOne(id);
  }

  @Get('cnpj/:cnpj')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve a hotel by CNPJ' })
  @ApiParam({
    name: 'cnpj',
    description: 'Hotel CNPJ',
    example: '12.345.678/0001-90',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved hotel.',
    type: HotelEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Hotel not found.',
  })
  async findByCnpj(@Param('cnpj') cnpj: string): Promise<HotelEntity> {
    this.logger.log(`Retrieving hotel with CNPJ: ${cnpj}`);
    return this.hotelsService.findByCnpj(cnpj);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update a hotel by ID' })
  @ApiParam({
    name: 'id',
    description: 'Hotel ID',
    example: 'uuid-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The hotel has been successfully updated.',
    type: HotelEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Hotel not found.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data.',
  })
  async update(
    @Param('id') id: string,
    @Body() updateHotelDto: UpdateHotelDto,
  ): Promise<HotelEntity> {
    this.logger.log(`Updating hotel with ID: ${id}`);
    return this.hotelsService.update(id, updateHotelDto);
  }

  @Patch(':id/activate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Activate a hotel' })
  @ApiParam({
    name: 'id',
    description: 'Hotel ID',
    example: 'uuid-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The hotel has been successfully activated.',
    type: HotelEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Hotel not found.',
  })
  async activate(@Param('id') id: string): Promise<HotelEntity> {
    this.logger.log(`Activating hotel with ID: ${id}`);
    return this.hotelsService.activate(id);
  }

  @Patch(':id/deactivate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Deactivate a hotel' })
  @ApiParam({
    name: 'id',
    description: 'Hotel ID',
    example: 'uuid-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The hotel has been successfully deactivated.',
    type: HotelEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Hotel not found.',
  })
  async deactivate(@Param('id') id: string): Promise<HotelEntity> {
    this.logger.log(`Deactivating hotel with ID: ${id}`);
    return this.hotelsService.deactivate(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a hotel by ID' })
  @ApiParam({
    name: 'id',
    description: 'Hotel ID',
    example: 'uuid-string',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'The hotel has been successfully deleted.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Hotel not found.',
  })
  async remove(@Param('id') id: string): Promise<void> {
    this.logger.log(`Deleting hotel with ID: ${id}`);
    await this.hotelsService.remove(id);
  }
}



