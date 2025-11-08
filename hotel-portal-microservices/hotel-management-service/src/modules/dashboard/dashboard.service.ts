import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class DashboardService {
  private readonly logger = new Logger(DashboardService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getDashboardData() {
    this.logger.log('Getting dashboard data from database');
    
    try {
      // Buscar dados reais do banco de dados
      const [
        totalHotels,
        totalUsers,
        totalRooms,
        totalBookings,
        activeBookings,
      ] = await Promise.all([
        this.prisma.hotel.count(),
        this.prisma.hotelUser.count(),
        this.prisma.room.count(),
        this.prisma.booking.count(),
        this.prisma.booking.count({
          where: {
            status: {
              in: ['confirmed', 'checked-in']
            }
          }
        }),
      ]);

      // Calcular receita do mês atual
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const bookingsThisMonth = await this.prisma.booking.findMany({
        where: {
          createdAt: {
            gte: startOfMonth
          }
        },
        select: {
          totalAmount: true
        }
      });

      const revenue = bookingsThisMonth.reduce((sum, booking) => sum + booking.totalAmount, 0);

      // Calcular taxa de ocupação
      const roomsOccupied = await this.prisma.booking.count({
        where: {
          status: 'checked-in'
        }
      });
      const occupancyRate = totalRooms > 0 ? (roomsOccupied / totalRooms) * 100 : 0;

      // Buscar bookings recentes
      const recentBookings = await this.prisma.booking.findMany({
        take: 5,
        orderBy: {
          createdAt: 'desc'
        },
        include: {
          room: {
            include: {
              hotel: true
            }
          }
        }
      });

      // Dados de hospedagens por mês (últimos 6 meses)
      const hospedagensPorMes = await this.getHospedagensPorMes();

      return {
        totalHotels,
        totalUsers,
        totalRooms,
        totalBookings,
        activeBookings,
        revenue,
        occupancyRate: Math.round(occupancyRate * 10) / 10,
        recentBookings: recentBookings.map(booking => ({
          id: booking.id,
          guestName: `Hóspede ${booking.guestId.substring(0, 8)}`,
          hotelName: booking.room?.hotel?.name || 'Hotel',
          checkIn: booking.checkIn.toISOString().split('T')[0],
          checkOut: booking.checkOut.toISOString().split('T')[0],
          status: booking.status
        })),
        hospedagensPorMes
      };
    } catch (error) {
      this.logger.error('Error getting dashboard data from database:', error);
      // Retornar dados mock em caso de erro
      return this.getMockDashboardData();
    }
  }

  private getMockDashboardData() {
    return {
      totalHotels: 15,
      totalUsers: 45,
      totalRooms: 120,
      totalBookings: 89,
      activeBookings: 23,
      revenue: 125000.50,
      occupancyRate: 78.5,
      recentBookings: [
        {
          id: '1',
          guestName: 'João Silva',
          hotelName: 'Hotel Central',
          checkIn: '2025-01-15',
          checkOut: '2025-01-18',
          status: 'confirmed'
        },
        {
          id: '2',
          guestName: 'Maria Santos',
          hotelName: 'Hotel Plaza',
          checkIn: '2025-01-16',
          checkOut: '2025-01-20',
          status: 'confirmed'
        }
      ],
      hospedagensPorMes: [
        { mes: 'Janeiro', quantidade: 45 },
        { mes: 'Fevereiro', quantidade: 52 },
        { mes: 'Março', quantidade: 38 },
        { mes: 'Abril', quantidade: 61 },
        { mes: 'Maio', quantidade: 47 },
        { mes: 'Junho', quantidade: 55 }
      ]
    };
  }

  async getDashboardStats() {
    this.logger.log('Getting dashboard statistics');
    
    return {
      totalRevenue: 125000.50,
      monthlyGrowth: 12.5,
      occupancyRate: 78.5,
      averageRating: 4.2,
      totalGuests: 89,
      repeatGuests: 23
    };
  }

  async getHospedagensPorMes() {
    this.logger.log('Getting bookings per month data');
    
    try {
      const mesesNomes = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
      const currentDate = new Date();
      const currentMonth = currentDate.getMonth();
      const currentYear = currentDate.getFullYear();

      // Buscar dados dos últimos 6 meses
      const result = [];
      for (let i = 5; i >= 0; i--) {
        const monthIndex = (currentMonth - i + 12) % 12;
        const year = currentMonth - i < 0 ? currentYear - 1 : currentYear;
        
        const startDate = new Date(year, monthIndex, 1);
        const endDate = new Date(year, monthIndex + 1, 0);
        endDate.setHours(23, 59, 59, 999);

        const count = await this.prisma.booking.count({
          where: {
            createdAt: {
              gte: startDate,
              lte: endDate
            }
          }
        });

        result.push({
          mes: mesesNomes[monthIndex],
          quantidade: count
        });
      }

      return result;
    } catch (error) {
      this.logger.error('Error getting bookings per month:', error);
      return [
        { mes: 'Janeiro', quantidade: 45 },
        { mes: 'Fevereiro', quantidade: 52 },
        { mes: 'Março', quantidade: 38 },
        { mes: 'Abril', quantidade: 61 },
        { mes: 'Maio', quantidade: 47 },
        { mes: 'Junho', quantidade: 55 }
      ];
    }
  }
}
