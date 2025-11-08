import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class BookingIntegrationService {
  private readonly logger = new Logger(BookingIntegrationService.name);
  private readonly bookingServiceUrl = 'http://localhost:4002/api/v1';

  constructor(private readonly httpService: HttpService) {}

  async getBookingsForHotel(hotelId: string) {
    try {
      this.logger.log(`Fetching bookings for hotel ${hotelId}`);
      
      // Buscar todas as reservas primeiro (o booking service retorna todas)
      const response = await firstValueFrom(
        this.httpService.get(`${this.bookingServiceUrl}/bookings`)
      );

      // Filtrar pelo hotelId se necessário
      const allBookings = Array.isArray(response.data) ? response.data : [];
      this.logger.log(`Found ${allBookings.length} total bookings`);
      
      // Se não especificar hotelId ou for default, retornar todas
      if (!hotelId || hotelId === 'default-hotel-id') {
        return allBookings;
      }
      
      // Filtrar por hotelId
      const filteredBookings = allBookings.filter(b => b.hotelId === hotelId);
      this.logger.log(`Filtered to ${filteredBookings.length} bookings for hotel ${hotelId}`);
      
      return filteredBookings;
    } catch (error) {
      this.logger.error(`Error fetching bookings: ${error.message}`);
      return [];
    }
  }

  async getBookingStats(hotelId: string) {
    try {
      const bookings = await this.getBookingsForHotel(hotelId);
      
      const stats = {
        totalReservas: bookings.length,
        totalReceitas: 0,
        receitasPendentes: 0,
        checkIns: 0,
        checkOuts: 0,
        receitasPorServico: {
          hospedagem: 0,
          alimentacao: 0,
          servicos: 0,
        },
        receitasPorMetodo: {
          cartaoCredito: 0,
          pix: 0,
          dinheiro: 0,
        },
      };

      // Calcular estatísticas baseadas nas reservas
      bookings.forEach(booking => {
        const valor = booking.totalAmount || 0;
        
        // Total de receitas (todas as reservas)
        stats.totalReceitas += valor;
        
        // Receitas pendentes (reservas não pagas)
        if (booking.status === 'pending' || booking.status === 'confirmed') {
          stats.receitasPendentes += valor;
        }
        
        // Check-ins e check-outs
        if (booking.status === 'checked-in') {
          stats.checkIns++;
        }
        if (booking.status === 'checked-out') {
          stats.checkOuts++;
        }
        
        // Receitas por serviço (assumindo que hospedagem é o principal)
        stats.receitasPorServico.hospedagem += valor * 0.8; // 80% hospedagem
        stats.receitasPorServico.alimentacao += valor * 0.15; // 15% alimentação
        stats.receitasPorServico.servicos += valor * 0.05; // 5% serviços
        
        // Receitas por método de pagamento (distribuição simulada)
        stats.receitasPorMetodo.cartaoCredito += valor * 0.6; // 60% cartão
        stats.receitasPorMetodo.pix += valor * 0.3; // 30% PIX
        stats.receitasPorMetodo.dinheiro += valor * 0.1; // 10% dinheiro
      });

      return stats;
    } catch (error) {
      this.logger.error(`Error calculating booking stats: ${error.message}`);
      return {
        totalReservas: 0,
        totalReceitas: 0,
        receitasPendentes: 0,
        checkIns: 0,
        checkOuts: 0,
        receitasPorServico: {
          hospedagem: 0,
          alimentacao: 0,
          servicos: 0,
        },
        receitasPorMetodo: {
          cartaoCredito: 0,
          pix: 0,
          dinheiro: 0,
        },
      };
    }
  }
}
