import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiBearerAuth('JWT-auth')
@ApiTags('dashboard')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get dashboard data' })
  @ApiResponse({ status: 200, description: 'Dashboard data retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getDashboardData() {
    return this.dashboardService.getDashboardData();
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get dashboard statistics' })
  @ApiResponse({ status: 200, description: 'Dashboard statistics retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getDashboardStats() {
    return this.dashboardService.getDashboardStats();
  }

  @Get('hospedagens-por-mes')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get hospedagens por mês data' })
  @ApiResponse({ status: 200, description: 'Hospedagens por mês data retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getHospedagensPorMes() {
    return this.dashboardService.getHospedagensPorMes();
  }
}
