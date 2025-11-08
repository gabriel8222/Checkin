import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class MetricsService {
  private readonly logger = new Logger(MetricsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getSummary(): Promise<any> {
    try {
      const [
        totalUsers,
        totalHotels,
        totalBookings,
        totalRooms,
        activeBookings,
      ] = await Promise.all([
        this.prisma.portalUser.count(),
        this.prisma.hotel.count(),
        this.prisma.booking.count(),
        this.prisma.room.count(),
        this.prisma.booking.count({
          where: {
            status: {
              in: ['confirmed', 'checked-in']
            }
          }
        }),
      ]);

      // Calcular receita
      const bookings = await this.prisma.booking.findMany({
        select: {
          totalAmount: true
        }
      });
      const revenue = bookings.reduce((sum, b) => sum + b.totalAmount, 0);

      // Crescimento (comparar com mês passado)
      const lastMonth = new Date();
      lastMonth.setMonth(lastMonth.getMonth() - 1);

      const usersLastMonth = await this.prisma.portalUser.count({
        where: {
          createdAt: {
            lt: lastMonth
          }
        }
      });

      const userGrowth = usersLastMonth > 0 
        ? ((totalUsers - usersLastMonth) / usersLastMonth) * 100 
        : 0;

      return {
        totalUsers,
        totalHotels,
        totalBookings,
        totalRooms,
        activeBookings,
        revenue,
        revenueGrowth: 0, // TODO: Calcular crescimento real
        userGrowth: Math.round(userGrowth * 10) / 10,
      };
    } catch (error) {
      this.logger.error('Error getting metrics summary:', error);
      throw error;
    }
  }

  async getGrowth(): Promise<any> {
    try {
      const now = new Date();
      const lastMonth = new Date();
      lastMonth.setMonth(lastMonth.getMonth() - 1);

      const [
        currentHotels,
        lastMonthHotels,
        currentUsers,
        lastMonthUsers,
        currentBookings,
        lastMonthBookings,
      ] = await Promise.all([
        this.prisma.hotel.count(),
        this.prisma.hotel.count({
          where: { createdAt: { lt: lastMonth } }
        }),
        this.prisma.portalUser.count(),
        this.prisma.portalUser.count({
          where: { createdAt: { lt: lastMonth } }
        }),
        this.prisma.booking.count(),
        this.prisma.booking.count({
          where: { createdAt: { lt: lastMonth } }
        }),
      ]);

      // Calcular receitas
      const [currentRevenue, lastMonthRevenue] = await Promise.all([
        this.prisma.booking.aggregate({
          _sum: { totalAmount: true }
        }),
        this.prisma.booking.aggregate({
          where: { createdAt: { lt: lastMonth } },
          _sum: { totalAmount: true }
        }),
      ]);

      const calcGrowth = (current: number, previous: number) => {
        return previous > 0 
          ? ((current - previous) / previous) * 100 
          : 0;
      };

      const hotelGrowth = calcGrowth(currentHotels, lastMonthHotels);
      const userGrowth = calcGrowth(currentUsers, lastMonthUsers);
      const bookingGrowth = calcGrowth(currentBookings, lastMonthBookings);
      
      const currentRev = currentRevenue._sum.totalAmount || 0;
      const lastRev = lastMonthRevenue._sum.totalAmount || 0;
      const revenueGrowth = calcGrowth(currentRev, lastRev);

      return {
        hotels: Math.round(hotelGrowth * 10) / 10,
        hotelsGrowth: Math.round(hotelGrowth * 10) / 10,
        users: Math.round(userGrowth * 10) / 10,
        usersGrowth: Math.round(userGrowth * 10) / 10,
        bookingsGrowth: Math.round(bookingGrowth * 10) / 10,
        revenue: Math.round(revenueGrowth * 10) / 10,
        revenueGrowth: Math.round(revenueGrowth * 10) / 10,
      };
    } catch (error) {
      this.logger.error('Error getting growth metrics:', error);
      throw error;
    }
  }

  async getActivity(): Promise<any> {
    try {
      const recentBookings = await this.prisma.booking.findMany({
        take: 10,
        orderBy: {
          createdAt: 'desc'
        },
        include: {
          hotel: {
            select: {
              name: true
            }
          },
          room: {
            select: {
              number: true
            }
          }
        }
      });

      return {
        recentBookings: recentBookings.map(b => ({
          id: b.id,
          hotelName: b.hotel.name,
          roomNumber: b.room.number,
          checkIn: b.checkIn,
          checkOut: b.checkOut,
          status: b.status,
          createdAt: b.createdAt
        }))
      };
    } catch (error) {
      this.logger.error('Error getting activity metrics:', error);
      throw error;
    }
  }

  async getDetailedUsage(): Promise<any> {
    try {
      const [
        totalHotels,
        activeHotels,
        totalRooms,
        occupiedRooms,
        totalBookings,
        totalConsumptions,
      ] = await Promise.all([
        this.prisma.hotel.count(),
        this.prisma.hotel.count({ where: { isActive: true } }),
        this.prisma.room.count(),
        this.prisma.booking.count({
          where: {
            status: 'checked-in'
          }
        }),
        this.prisma.booking.count(),
        this.prisma.consumption.count(),
      ]);

      // Buscar receita total
      const bookings = await this.prisma.booking.findMany({
        select: {
          totalAmount: true
        }
      });
      const totalRevenue = bookings.reduce((sum, b) => sum + b.totalAmount, 0);

      // Calcular médias
      const avgBookingsPerHotel = totalHotels > 0 ? totalBookings / totalHotels : 0;
      const avgConsumptionsPerBooking = totalBookings > 0 ? totalConsumptions / totalBookings : 0;
      const avgRevenuePerHotel = totalHotels > 0 ? totalRevenue / totalHotels : 0;
      const avgRevenuePerBooking = totalBookings > 0 ? totalRevenue / totalBookings : 0;
      const occupancyRate = totalRooms > 0 ? (occupiedRooms / totalRooms) * 100 : 0;

      return {
        totalHotels,
        activeHotels,
        totalRooms,
        occupiedRooms,
        totalBookings,
        totalConsumptions,
        totalRevenue,
        occupancyRate: Math.round(occupancyRate * 10) / 10,
        avgBookingsPerHotel,
        avgConsumptionsPerBooking,
        avgRevenuePerHotel,
        avgRevenuePerBooking,
      };
    } catch (error) {
      this.logger.error('Error getting detailed usage:', error);
      throw error;
    }
  }

  async getByPeriod(period: 'day' | 'week' | 'month' | 'year'): Promise<any> {
    try {
      const now = new Date();
      let startDate = new Date();

      switch (period) {
        case 'day':
          startDate.setDate(now.getDate() - 1);
          break;
        case 'week':
          startDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          startDate.setMonth(now.getMonth() - 1);
          break;
        case 'year':
          startDate.setFullYear(now.getFullYear() - 1);
          break;
      }

      const bookings = await this.prisma.booking.count({
        where: {
          createdAt: {
            gte: startDate
          }
        }
      });

      const revenue = await this.prisma.booking.aggregate({
        where: {
          createdAt: {
            gte: startDate
          }
        },
        _sum: {
          totalAmount: true
        }
      });

      return {
        period,
        startDate,
        endDate: now,
        bookings,
        revenue: revenue._sum.totalAmount || 0,
      };
    } catch (error) {
      this.logger.error('Error getting period metrics:', error);
      throw error;
    }
  }
}

