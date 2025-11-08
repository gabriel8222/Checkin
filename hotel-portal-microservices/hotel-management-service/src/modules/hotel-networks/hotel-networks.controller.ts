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
  ParseIntPipe,
  DefaultValuePipe
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { HotelNetworksService } from './hotel-networks.service';

@ApiTags('hotel-networks')
@Controller('hotel-networks')
export class HotelNetworksController {
  private readonly logger = new Logger(HotelNetworksController.name);

  constructor(private readonly hotelNetworksService: HotelNetworksService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get all hotel networks' })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Maximum number of results',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved hotel networks.',
  })
  async findAll(
    @Query('limit', new DefaultValuePipe(100), ParseIntPipe) limit: number
  ): Promise<any> {
    this.logger.log(`Retrieving hotel networks (limit: ${limit})`);
    return this.hotelNetworksService.findAll(limit);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get hotel network by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved hotel network.',
  })
  async findOne(@Param('id') id: string): Promise<any> {
    this.logger.log(`Retrieving hotel network: ${id}`);
    return this.hotelNetworksService.findOne(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create hotel network' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Hotel network created successfully.',
  })
  async create(@Body() data: any): Promise<any> {
    this.logger.log(`Creating hotel network: ${data.name}`);
    return this.hotelNetworksService.create(data);
  }
}


