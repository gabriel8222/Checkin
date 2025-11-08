import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { FinancialService } from './financial.service';
import { CreateTransactionDto, UpdateTransactionDto } from './dto/transaction.dto';

@ApiTags('financial')
@Controller('financial')
export class FinancialController {
  constructor(private readonly financialService: FinancialService) {}

  // ===== TRANSACTIONS =====
  @Post('transactions')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create financial transaction' })
  @ApiResponse({ status: 201, description: 'Transaction created successfully' })
  async createTransaction(@Body() createDto: CreateTransactionDto) {
    return this.financialService.createTransaction(createDto);
  }

  @Get('transactions')
  @ApiOperation({ summary: 'Get all transactions' })
  @ApiQuery({ name: 'hotelId', required: false })
  @ApiQuery({ name: 'tipo', required: false })
  @ApiQuery({ name: 'categoria', required: false })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'reconciliationStatus', required: false })
  @ApiQuery({ name: 'dataInicio', required: false })
  @ApiQuery({ name: 'dataFim', required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiResponse({ status: 200, description: 'Transactions list' })
  async getTransactions(@Query() filters: any) {
    return this.financialService.getTransactions(filters);
  }

  @Get('transactions/:id')
  @ApiOperation({ summary: 'Get transaction by ID' })
  @ApiParam({ name: 'id', description: 'Transaction ID' })
  @ApiResponse({ status: 200, description: 'Transaction found' })
  @ApiResponse({ status: 404, description: 'Transaction not found' })
  async getTransactionById(@Param('id') id: string) {
    return this.financialService.getTransactionById(id);
  }

  @Put('transactions/:id')
  @ApiOperation({ summary: 'Update transaction' })
  @ApiParam({ name: 'id', description: 'Transaction ID' })
  @ApiResponse({ status: 200, description: 'Transaction updated' })
  @ApiResponse({ status: 404, description: 'Transaction not found' })
  async updateTransaction(
    @Param('id') id: string,
    @Body() updateDto: UpdateTransactionDto,
  ) {
    return this.financialService.updateTransaction(id, updateDto);
  }

  @Delete('transactions/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete transaction' })
  @ApiParam({ name: 'id', description: 'Transaction ID' })
  @ApiResponse({ status: 204, description: 'Transaction deleted' })
  @ApiResponse({ status: 404, description: 'Transaction not found' })
  async deleteTransaction(@Param('id') id: string) {
    return this.financialService.deleteTransaction(id);
  }

  // ===== DASHBOARD =====
  @Get('dashboard/kpis')
  @ApiOperation({ summary: 'Get dashboard KPIs' })
  @ApiQuery({ name: 'hotelId', required: true })
  @ApiResponse({ status: 200, description: 'Dashboard KPIs' })
  async getDashboardKPIs(@Query('hotelId') hotelId: string) {
    return this.financialService.getDashboardKPIs(hotelId);
  }

  // ===== REPORTS =====
  @Get('reports/summary')
  @ApiOperation({ summary: 'Get financial summary' })
  @ApiQuery({ name: 'hotelId', required: true })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  @ApiResponse({ status: 200, description: 'Financial summary' })
  async getFinancialSummary(
    @Query('hotelId') hotelId: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    return this.financialService.getFinancialSummary(hotelId, start, end);
  }

  @Get('guest-reservations')
  @ApiOperation({ summary: 'Get guest reservations with financial data' })
  @ApiQuery({ name: 'hotelId', required: true })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'paymentStatus', required: false })
  @ApiQuery({ name: 'dateFrom', required: false })
  @ApiQuery({ name: 'dateTo', required: false })
  @ApiResponse({ status: 200, description: 'Guest reservations list' })
  async getGuestReservations(@Query() filters: any) {
    return this.financialService.getGuestReservations(filters);
  }
}


