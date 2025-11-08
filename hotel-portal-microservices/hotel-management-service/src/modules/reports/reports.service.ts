import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class ReportsService {
  private readonly logger = new Logger(ReportsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getRevenueReport(params: {
    startDate?: Date;
    endDate?: Date;
    hotelId?: string;
  }): Promise<any> {
    try {
      const where: any = {};

      if (params.startDate || params.endDate) {
        where.createdAt = {};
        if (params.startDate) where.createdAt.gte = params.startDate;
        if (params.endDate) where.createdAt.lte = params.endDate;
      }

      if (params.hotelId) {
        where.hotelId = params.hotelId;
      }

      // Buscar bookings no período
      const bookings = await this.prisma.booking.findMany({
        where,
        select: {
          id: true,
          totalAmount: true,
          createdAt: true,
          checkIn: true,
          checkOut: true,
          status: true,
          hotel: {
            select: {
              id: true,
              name: true,
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      // Calcular totais
      const totalRevenue = bookings.reduce((sum, b) => sum + b.totalAmount, 0);
      const totalBookings = bookings.length;
      const avgRevenue = totalBookings > 0 ? totalRevenue / totalBookings : 0;

      // Agrupar por mês
      const revenueByMonth = bookings.reduce((acc: any, booking) => {
        const month = new Date(booking.createdAt).toLocaleDateString('pt-BR', { 
          year: 'numeric', 
          month: 'short' 
        });
        
        if (!acc[month]) {
          acc[month] = {
            month,
            revenue: 0,
            bookings: 0,
          };
        }
        
        acc[month].revenue += booking.totalAmount;
        acc[month].bookings += 1;
        
        return acc;
      }, {});

      // Agrupar por hotel
      const revenueByHotel = bookings.reduce((acc: any, booking) => {
        const hotelId = booking.hotel.id;
        const hotelName = booking.hotel.name;
        
        if (!acc[hotelId]) {
          acc[hotelId] = {
            hotelId,
            hotelName,
            revenue: 0,
            bookings: 0,
          };
        }
        
        acc[hotelId].revenue += booking.totalAmount;
        acc[hotelId].bookings += 1;
        
        return acc;
      }, {});

      // Retornar no formato esperado pelo frontend
      return {
        totalRevenue,
        periodRevenue: totalRevenue,
        avgRevenuePerHotel: totalRevenue / (Object.keys(revenueByHotel).length || 1),
        avgRevenuePerBooking: avgRevenue,
        revenueByHotel: Object.values(revenueByHotel),
        revenueByMonth: Object.values(revenueByMonth),
        summary: {
          totalRevenue,
          totalBookings,
          avgRevenue,
          period: {
            startDate: params.startDate || null,
            endDate: params.endDate || null,
          }
        },
        byMonth: Object.values(revenueByMonth),
        byHotel: Object.values(revenueByHotel),
        transactions: bookings.slice(0, 50).map(b => ({
          id: b.id,
          hotelName: b.hotel.name,
          amount: b.totalAmount,
          date: b.createdAt,
          status: b.status,
        }))
      };
    } catch (error) {
      this.logger.error('Error getting revenue report:', error);
      throw error;
    }
  }

  async getUsageReport(params: {
    startDate?: Date;
    endDate?: Date;
    hotelId?: string;
  }): Promise<any> {
    try {
      const where: any = {};

      if (params.startDate || params.endDate) {
        where.createdAt = {};
        if (params.startDate) where.createdAt.gte = params.startDate;
        if (params.endDate) where.createdAt.lte = params.endDate;
      }

      if (params.hotelId) {
        where.hotelId = params.hotelId;
      }

      const [bookings, consumptions, rooms] = await Promise.all([
        this.prisma.booking.count({ where }),
        this.prisma.consumption.count({ where }),
        this.prisma.room.count({ where: params.hotelId ? { hotelId: params.hotelId } : {} }),
      ]);

      const occupancyData = await this.prisma.booking.count({
        where: {
          ...where,
          status: 'checked-in'
        }
      });

      const occupancyRate = rooms > 0 ? (occupancyData / rooms) * 100 : 0;

      return {
        bookings,
        consumptions,
        rooms,
        occupancyRate: Math.round(occupancyRate * 10) / 10,
        avgConsumptionsPerBooking: bookings > 0 ? consumptions / bookings : 0,
      };
    } catch (error) {
      this.logger.error('Error getting usage report:', error);
      throw error;
    }
  }

  async getBookingsReport(params: {
    startDate?: Date;
    endDate?: Date;
    hotelId?: string;
  }): Promise<any> {
    try {
      const where: any = {};

      if (params.startDate || params.endDate) {
        where.checkIn = {};
        if (params.startDate) where.checkIn.gte = params.startDate;
        if (params.endDate) where.checkIn.lte = params.endDate;
      }

      if (params.hotelId) {
        where.hotelId = params.hotelId;
      }

      const bookings = await this.prisma.booking.findMany({
        where,
        include: {
          hotel: {
            select: {
              name: true
            }
          },
          room: {
            select: {
              number: true,
              type: true
            }
          }
        },
        orderBy: {
          checkIn: 'desc'
        },
        take: 100
      });

      // Agrupar por status
      const byStatus = bookings.reduce((acc: any, booking) => {
        const status = booking.status;
        if (!acc[status]) {
          acc[status] = 0;
        }
        acc[status] += 1;
        return acc;
      }, {});

      return {
        total: bookings.length,
        byStatus,
        bookings: bookings.map(b => ({
          id: b.id,
          hotelName: b.hotel.name,
          roomNumber: b.room.number,
          roomType: b.room.type,
          checkIn: b.checkIn,
          checkOut: b.checkOut,
          status: b.status,
          totalAmount: b.totalAmount,
        }))
      };
    } catch (error) {
      this.logger.error('Error getting bookings report:', error);
      throw error;
    }
  }
}

