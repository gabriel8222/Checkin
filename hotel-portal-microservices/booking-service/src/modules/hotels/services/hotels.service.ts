import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import { CreateHotelDto } from '../dto/create-hotel.dto';
import { UpdateHotelDto } from '../dto/update-hotel.dto';
import { CreateRoomDto } from '../dto/create-room.dto';

@Injectable()
export class HotelsService {
  private readonly logger = new Logger(HotelsService.name);

  constructor(private readonly prisma: PrismaService) {}

  // Hotel CRUD operations
  async createHotel(createHotelDto: CreateHotelDto) {
    try {
      const hotel = await this.prisma.hotel.create({
        data: {
          name: createHotelDto.name,
          cnpj: createHotelDto.cnpj,
          address: createHotelDto.address,
          city: createHotelDto.city,
          state: createHotelDto.state,
          zipCode: createHotelDto.zipCode,
          phone: createHotelDto.phone,
          email: createHotelDto.email,
          isActive: createHotelDto.isActive ?? true,
        },
      });

      this.logger.log(`Hotel created: ${hotel.id}`);
      return hotel;
    } catch (error) {
      this.logger.error(`Error creating hotel: ${error.message}`);
      throw error;
    }
  }

  async findAllHotels(filters?: {
    name?: string;
    city?: string;
    state?: string;
    isActive?: boolean;
    limit?: number;
    offset?: number;
  }) {
    const where: any = {};

    if (filters?.name) {
      where.name = {
        contains: filters.name,
        mode: 'insensitive',
      };
    }
    if (filters?.city) {
      where.city = {
        contains: filters.city,
        mode: 'insensitive',
      };
    }
    if (filters?.state) {
      where.state = filters.state;
    }
    if (filters?.isActive !== undefined) {
      where.isActive = filters.isActive;
    }

    const hotels = await this.prisma.hotel.findMany({
      where,
      include: {
        _count: {
          select: {
            rooms: true,
            bookings: true,
            consumptions: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: filters?.limit || 50,
      skip: filters?.offset || 0,
    });

    return hotels;
  }

  async findHotelById(id: string) {
    return this.prisma.hotel.findUnique({
      where: { id },
      include: {
        rooms: {
          where: { isActive: true },
          orderBy: { number: 'asc' },
        },
        bookings: {
          include: {
            guest: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
            room: {
              select: {
                id: true,
                number: true,
                type: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
          take: 10,
        },
        _count: {
          select: {
            rooms: true,
            bookings: true,
            consumptions: true,
          },
        },
      },
    });
  }

  async findHotelByCnpj(cnpj: string) {
    return this.prisma.hotel.findUnique({
      where: { cnpj },
    });
  }

  async updateHotel(id: string, updateHotelDto: UpdateHotelDto) {
    try {
      const hotel = await this.prisma.hotel.update({
        where: { id },
        data: {
          name: updateHotelDto.name,
          cnpj: updateHotelDto.cnpj,
          address: updateHotelDto.address,
          city: updateHotelDto.city,
          state: updateHotelDto.state,
          zipCode: updateHotelDto.zipCode,
          phone: updateHotelDto.phone,
          email: updateHotelDto.email,
          isActive: updateHotelDto.isActive,
        },
      });

      this.logger.log(`Hotel updated: ${hotel.id}`);
      return hotel;
    } catch (error) {
      this.logger.error(`Error updating hotel: ${error.message}`);
      throw error;
    }
  }

  async removeHotel(id: string) {
    try {
      await this.prisma.hotel.delete({
        where: { id },
      });

      this.logger.log(`Hotel deleted: ${id}`);
      return { message: 'Hotel deleted successfully' };
    } catch (error) {
      this.logger.error(`Error deleting hotel: ${error.message}`);
      throw error;
    }
  }

  // Room CRUD operations
  async createRoom(createRoomDto: CreateRoomDto) {
    try {
      const room = await this.prisma.room.create({
        data: {
          hotelId: createRoomDto.hotelId,
          number: createRoomDto.number,
          type: createRoomDto.type,
          capacity: createRoomDto.capacity,
          price: createRoomDto.price,
          description: createRoomDto.description,
          amenities: createRoomDto.amenities || [],
          isActive: createRoomDto.isActive ?? true,
        },
      });

      this.logger.log(`Room created: ${room.id}`);
      return room;
    } catch (error) {
      this.logger.error(`Error creating room: ${error.message}`);
      throw error;
    }
  }

  async findAllRooms(hotelId?: string, filters?: {
    type?: string;
    capacity?: number;
    isActive?: boolean;
    limit?: number;
    offset?: number;
  }) {
    const where: any = {};

    if (hotelId) {
      where.hotelId = hotelId;
    }
    if (filters?.type) {
      where.type = filters.type;
    }
    if (filters?.capacity) {
      where.capacity = { gte: filters.capacity };
    }
    if (filters?.isActive !== undefined) {
      where.isActive = filters.isActive;
    }

    const rooms = await this.prisma.room.findMany({
      where,
      include: {
        hotel: {
          select: {
            id: true,
            name: true,
            address: true,
          },
        },
        bookings: {
          where: {
            status: {
              in: ['confirmed', 'checked-in'],
            },
          },
          select: {
            id: true,
            checkIn: true,
            checkOut: true,
            status: true,
          },
        },
        _count: {
          select: {
            bookings: true,
          },
        },
      },
      orderBy: [
        { hotelId: 'asc' },
        { number: 'asc' },
      ],
      take: filters?.limit || 50,
      skip: filters?.offset || 0,
    });

    return rooms;
  }

  async findRoomById(id: string) {
    return this.prisma.room.findUnique({
      where: { id },
      include: {
        hotel: true,
        bookings: {
          include: {
            guest: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });
  }

  async updateRoom(id: string, updateRoomDto: Partial<CreateRoomDto>) {
    try {
      const room = await this.prisma.room.update({
        where: { id },
        data: {
          number: updateRoomDto.number,
          type: updateRoomDto.type,
          capacity: updateRoomDto.capacity,
          price: updateRoomDto.price,
          description: updateRoomDto.description,
          amenities: updateRoomDto.amenities,
          isActive: updateRoomDto.isActive,
        },
      });

      this.logger.log(`Room updated: ${room.id}`);
      return room;
    } catch (error) {
      this.logger.error(`Error updating room: ${error.message}`);
      throw error;
    }
  }

  async removeRoom(id: string) {
    try {
      await this.prisma.room.delete({
        where: { id },
      });

      this.logger.log(`Room deleted: ${id}`);
      return { message: 'Room deleted successfully' };
    } catch (error) {
      this.logger.error(`Error deleting room: ${error.message}`);
      throw error;
    }
  }

  // Availability and booking operations
  async getRoomAvailability(roomId: string, checkIn: Date, checkOut: Date) {
    const conflictingBookings = await this.prisma.booking.findMany({
      where: {
        roomId,
        status: {
          in: ['confirmed', 'checked-in'],
        },
        OR: [
          {
            AND: [
              { checkIn: { lte: checkIn } },
              { checkOut: { gt: checkIn } },
            ],
          },
          {
            AND: [
              { checkIn: { lt: checkOut } },
              { checkOut: { gte: checkOut } },
            ],
          },
          {
            AND: [
              { checkIn: { gte: checkIn } },
              { checkOut: { lte: checkOut } },
            ],
          },
        ],
      },
    });

    return {
      available: conflictingBookings.length === 0,
      conflictingBookings,
    };
  }

  async getAvailableRooms(hotelId: string, checkIn: Date, checkOut: Date, filters?: {
    type?: string;
    capacity?: number;
  }) {
    const where: any = {
      hotelId,
      isActive: true,
    };

    if (filters?.type) {
      where.type = filters.type;
    }
    if (filters?.capacity) {
      where.capacity = { gte: filters.capacity };
    }

    const rooms = await this.prisma.room.findMany({
      where,
      include: {
        bookings: {
          where: {
            status: {
              in: ['confirmed', 'checked-in'],
            },
            OR: [
              {
                AND: [
                  { checkIn: { lte: checkIn } },
                  { checkOut: { gt: checkIn } },
                ],
              },
              {
                AND: [
                  { checkIn: { lt: checkOut } },
                  { checkOut: { gte: checkOut } },
                ],
              },
              {
                AND: [
                  { checkIn: { gte: checkIn } },
                  { checkOut: { lte: checkOut } },
                ],
              },
            ],
          },
        },
      },
    });

    const availableRooms = rooms.filter(room => room.bookings.length === 0);

    return availableRooms;
  }

  // Statistics
  async getHotelStats(hotelId?: string) {
    const where = hotelId ? { hotelId } : {};

    const [totalRooms, activeRooms, totalBookings, activeBookings] = await Promise.all([
      this.prisma.room.count({ where: { ...where, isActive: true } }),
      this.prisma.room.count({ where: { ...where, isActive: true } }),
      this.prisma.booking.count({ where }),
      this.prisma.booking.count({
        where: {
          ...where,
          status: {
            in: ['confirmed', 'checked-in'],
          },
        },
      }),
    ]);

    const occupancyRate = totalRooms > 0 ? ((activeBookings / totalRooms) * 100).toFixed(2) : '0.00';

    return {
      totalRooms,
      activeRooms,
      totalBookings,
      activeBookings,
      occupancyRate,
    };
  }
}



