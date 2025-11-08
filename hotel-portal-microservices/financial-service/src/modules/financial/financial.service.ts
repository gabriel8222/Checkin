import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateTransactionDto, UpdateTransactionDto } from './dto/transaction.dto';
import { BookingIntegrationService } from './booking-integration.service';

@Injectable()
export class FinancialService {
  private readonly logger = new Logger(FinancialService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly bookingIntegration: BookingIntegrationService,
  ) {}

  // ===== TRANSACTIONS =====
  async createTransaction(dto: CreateTransactionDto) {
    this.logger.log(`Creating transaction for hotel ${dto.hotelId}`);
    
    return this.prisma.financialTransaction.create({
      data: {
        ...dto,
        dataTransacao: dto.dataTransacao ? new Date(dto.dataTransacao) : new Date(),
      },
    });
  }

  async getTransactions(filters?: any) {
    const where: any = {};
    
    if (filters.hotelId) {
      where.hotelId = filters.hotelId;
    }
    
    if (filters.tipo) {
      where.tipo = filters.tipo;
    }
    
    if (filters.categoria) {
      where.categoria = filters.categoria;
    }
    
    if (filters.status) {
      where.status = filters.status;
    }
    
    if (filters.reconciliationStatus) {
      where.reconciliationStatus = filters.reconciliationStatus;
    }
    
    if (filters.dataInicio || filters.dataFim) {
      where.dataTransacao = {};
      if (filters.dataInicio) {
        where.dataTransacao.gte = new Date(filters.dataInicio);
      }
      if (filters.dataFim) {
        where.dataTransacao.lte = new Date(filters.dataFim);
      }
    }
    
    if (filters.search) {
      where.OR = [
        { descricao: { contains: filters.search, mode: 'insensitive' } },
        { nfeNumero: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const page = parseInt(filters.page) || 1;
    const limit = parseInt(filters.limit) || 100;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.financialTransaction.findMany({
        where,
        skip,
        take: limit,
        orderBy: { dataTransacao: 'desc' },
      }),
      this.prisma.financialTransaction.count({ where }),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getTransactionById(id: string) {
    const transaction = await this.prisma.financialTransaction.findUnique({
      where: { id },
    });

    if (!transaction) {
      throw new NotFoundException(`Transaction ${id} not found`);
    }

    return transaction;
  }

  async updateTransaction(id: string, dto: UpdateTransactionDto) {
    await this.getTransactionById(id); // Check if exists

    return this.prisma.financialTransaction.update({
      where: { id },
      data: {
        ...dto,
        dataPagamento: dto.dataPagamento ? new Date(dto.dataPagamento) : undefined,
        atualizadoEm: new Date(),
      },
    });
  }

  async deleteTransaction(id: string) {
    await this.getTransactionById(id); // Check if exists

    await this.prisma.financialTransaction.delete({
      where: { id },
    });
  }

  // ===== DASHBOARD & REPORTS =====
  async getDashboardKPIs(hotelId: string) {
    this.logger.log(`Getting dashboard KPIs for hotel: ${hotelId}`);
    
    try {
      // Buscar dados reais das reservas
      const bookingStats = await this.bookingIntegration.getBookingStats(hotelId);
      
      // Buscar transações financeiras (despesas, etc.)
      const transactions = await this.prisma.financialTransaction.findMany({
        where: hotelId && hotelId !== 'default-hotel-id' ? { hotelId } : {},
      });
      
      this.logger.log(`Found ${transactions.length} transactions`);
      
      const summary = {
        totalReceitas: bookingStats.totalReceitas,
        totalDespesas: transactions
          .filter(t => t.tipo === 'despesa')
          .reduce((sum, t) => sum + t.valor, 0),
        receitasPendentes: bookingStats.receitasPendentes,
        despesasPendentes: transactions
          .filter(t => t.tipo === 'despesa' && t.status === 'pendente')
          .reduce((sum, t) => sum + t.valor, 0),
        receitasReconciliadas: transactions
          .filter(t => t.tipo === 'receita' && t.reconciliationStatus === 'reconciliado')
          .reduce((sum, t) => sum + t.valor, 0),
        despesasReconciliadas: transactions
          .filter(t => t.tipo === 'despesa' && t.reconciliationStatus === 'reconciliado')
          .reduce((sum, t) => sum + t.valor, 0),
        totalReservas: bookingStats.totalReservas,
        pagamentosPendentes: bookingStats.receitasPendentes,
      };

      const pendingReconciliations = await this.prisma.financialTransaction.count({
        where: hotelId && hotelId !== 'default-hotel-id' ? {
          hotelId,
          reconciliationStatus: 'pendente',
        } : { reconciliationStatus: 'pendente' },
      });

      const recentTransactions = await this.prisma.financialTransaction.findMany({
        where: hotelId && hotelId !== 'default-hotel-id' ? { hotelId } : {},
        orderBy: { dataTransacao: 'desc' },
        take: 5,
      });

      return {
        summary: {
          ...summary,
          lucro: summary.totalReceitas - summary.totalDespesas,
        },
        pendingReconciliations,
        recentTransactions,
        bookingStats,
      };
    } catch (error) {
      this.logger.error(`Error getting dashboard KPIs: ${error.message}`, error.stack);
      
      // Retornar dados vazios em caso de erro
      return {
        summary: {
          totalReceitas: 0,
          totalDespesas: 0,
          receitasPendentes: 0,
          despesasPendentes: 0,
          receitasReconciliadas: 0,
          despesasReconciliadas: 0,
          totalReservas: 0,
          pagamentosPendentes: 0,
          lucro: 0,
        },
        pendingReconciliations: 0,
        recentTransactions: [],
        bookingStats: {
          totalReservas: 0,
          totalReceitas: 0,
          receitasPendentes: 0,
          checkIns: 0,
          checkOuts: 0,
        },
      };
    }
  }

  async getFinancialSummary(hotelId: string, startDate?: Date, endDate?: Date) {
    const where: any = { hotelId };
    
    if (startDate || endDate) {
      where.dataTransacao = {};
      if (startDate) where.dataTransacao.gte = startDate;
      if (endDate) where.dataTransacao.lte = endDate;
    }

    const transactions = await this.prisma.financialTransaction.findMany({
      where,
    });

    const totalReceitas = transactions
      .filter(t => t.tipo === 'receita')
      .reduce((sum, t) => sum + t.valor, 0);
    
    const totalDespesas = transactions
      .filter(t => t.tipo === 'despesa')
      .reduce((sum, t) => sum + t.valor, 0);

    return {
      totalReceitas,
      totalDespesas,
      lucro: totalReceitas - totalDespesas,
      totalTransacoes: transactions.length,
      periodo: {
        inicio: startDate?.toISOString() || null,
        fim: endDate?.toISOString() || null,
      },
    };
  }

  async getGuestReservations(filters: any) {
    const hotelId = filters.hotelId;
    
    this.logger.log(`Getting guest reservations for hotel ${hotelId || 'all'}`);
    
    try {
      // Buscar reservas do booking-service
      const bookings = await this.bookingIntegration.getBookingsForHotel(hotelId);
    
    // Transformar bookings em guest reservations format
    const guestReservations = bookings.map((booking: any) => ({
      id: booking.id,
      bookingId: booking.id,
      guestId: booking.guestId || booking.userId,
      guestName: booking.guestName || booking.user?.name || 'Guest',
      guestEmail: booking.guestEmail || booking.user?.email || '',
      guestDocument: booking.guestDocument || booking.user?.document || '',
      roomNumber: booking.roomNumber || booking.room?.number || 'N/A',
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      accommodationValue: booking.totalAmount || 0,
      consumptionsValue: 0, // TODO: buscar consumos reais
      totalValue: booking.totalAmount || 0,
      status: booking.status,
      paymentStatus: booking.paymentStatus || 'pending',
      paymentMethod: booking.paymentMethod || 'N/A',
      invoiceNumber: booking.invoiceNumber,
      consumptions: [],
    }));

    // Aplicar filtros
    let filtered = guestReservations;
    
    if (filters.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter((r: any) => 
        r.guestName.toLowerCase().includes(search) ||
        r.guestEmail.toLowerCase().includes(search) ||
        r.roomNumber.toLowerCase().includes(search)
      );
    }

    if (filters.status) {
      filtered = filtered.filter((r: any) => r.status === filters.status);
    }

    if (filters.paymentStatus) {
      filtered = filtered.filter((r: any) => r.paymentStatus === filters.paymentStatus);
    }

    if (filters.dateFrom) {
      const dateFrom = new Date(filters.dateFrom);
      filtered = filtered.filter((r: any) => new Date(r.checkIn) >= dateFrom);
    }

      if (filters.dateTo) {
        const dateTo = new Date(filters.dateTo);
        filtered = filtered.filter((r: any) => new Date(r.checkOut) <= dateTo);
      }

      return filtered;
    } catch (error) {
      this.logger.error(`Error getting guest reservations: ${error.message}`, error.stack);
      return []; // Retornar array vazio em caso de erro
    }
  }
}

