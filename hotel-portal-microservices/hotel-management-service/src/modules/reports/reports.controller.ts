import { 
  Controller, 
  Get, 
  Query, 
  HttpCode, 
  HttpStatus, 
  Logger 
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { ReportsService } from './reports.service';

@ApiTags('reports')
@Controller('reports')
export class ReportsController {
  private readonly logger = new Logger(ReportsController.name);

  constructor(private readonly reportsService: ReportsService) {}

  @Get('revenue')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get revenue report' })
  @ApiQuery({
    name: 'startDate',
    required: false,
    type: String,
    description: 'Start date (ISO format)',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    type: String,
    description: 'End date (ISO format)',
  })
  @ApiQuery({
    name: 'hotelId',
    required: false,
    type: String,
    description: 'Filter by hotel ID',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved revenue report.',
  })
  async getRevenue(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('hotelId') hotelId?: string,
  ): Promise<any> {
    this.logger.log(`Getting revenue report (startDate: ${startDate}, endDate: ${endDate}, hotelId: ${hotelId})`);
    
    const params = {
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      hotelId,
    };

    return this.reportsService.getRevenueReport(params);
  }

  @Get('usage')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get usage report' })
  @ApiQuery({
    name: 'startDate',
    required: false,
    type: String,
    description: 'Start date (ISO format)',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    type: String,
    description: 'End date (ISO format)',
  })
  @ApiQuery({
    name: 'hotelId',
    required: false,
    type: String,
    description: 'Filter by hotel ID',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved usage report.',
  })
  async getUsageReport(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('hotelId') hotelId?: string,
  ): Promise<any> {
    this.logger.log(`Getting usage report (startDate: ${startDate}, endDate: ${endDate}, hotelId: ${hotelId})`);
    
    const params = {
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      hotelId,
    };

    return this.reportsService.getUsageReport(params);
  }

  @Get('bookings')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get bookings report' })
  @ApiQuery({
    name: 'startDate',
    required: false,
    type: String,
    description: 'Start date (ISO format)',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    type: String,
    description: 'End date (ISO format)',
  })
  @ApiQuery({
    name: 'hotelId',
    required: false,
    type: String,
    description: 'Filter by hotel ID',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved bookings report.',
  })
  async getBookingsReport(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('hotelId') hotelId?: string,
  ): Promise<any> {
    this.logger.log(`Getting bookings report`);
    
    const params = {
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      hotelId,
    };

    return this.reportsService.getBookingsReport(params);
  }
}


