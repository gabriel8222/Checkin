import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';

@Injectable()
export class RoomsService {
  private readonly logger = new Logger(RoomsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createRoomDto: CreateRoomDto) {
    try {
      // Usar keyCode fornecido ou gerar automaticamente baseado no número do quarto
      const keyCode = createRoomDto.keyCode || `KEY-${createRoomDto.number}-2024`;

      const room = await this.prisma.room.create({
        data: {
          ...createRoomDto,
          keyCode,
        },
        include: {
          hotel: true,
          roomType: true,
        },
      });

      this.logger.log(`Room created: ${room.id} with key code: ${keyCode}`);
      return room;
    } catch (error) {
      this.logger.error(`Error creating room: ${error.message}`);
      throw error;
    }
  }

  async findAll(page: number = 1, limit: number = 10, filters: any = {}) {
    try {
      const validPage = page || 1;
      const validLimit = limit || 10;
      const skip = (validPage - 1) * validLimit;
      const where: any = {};

      if (filters.search) {
        where.OR = [
          { number: { contains: filters.search, mode: 'insensitive' } },
          { type: { contains: filters.search, mode: 'insensitive' } },
          { description: { contains: filters.search, mode: 'insensitive' } },
        ];
      }

      if (filters.type) {
        where.type = { contains: filters.type, mode: 'insensitive' };
      }

      if (filters.isActive !== undefined) {
        where.isActive = filters.isActive === 'true';
      }

      const [rooms, total] = await Promise.all([
        this.prisma.room.findMany({
          where,
          skip,
          take: validLimit,
          include: {
            hotel: {
              select: {
                id: true,
                name: true,
              },
            },
            roomType: {
              select: {
                id: true,
                name: true,
                baseCapacity: true,
                basePrice: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.room.count({ where }),
      ]);

      return {
        rooms,
        pagination: {
          page: validPage,
          limit: validLimit,
          total,
          totalPages: Math.ceil(total / validLimit),
        },
      };
    } catch (error) {
      this.logger.error(`Error finding rooms: ${error.message}`);
      throw error;
    }
  }

  async findOne(id: string) {
    try {
      const room = await this.prisma.room.findUnique({
        where: { id },
        include: {
          hotel: true,
          roomType: true,
          bookings: {
            select: {
              id: true,
              status: true,
              checkIn: true,
              checkOut: true,
              guest: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
            orderBy: { createdAt: 'desc' },
            take: 5,
          },
        },
      });

      if (!room) {
        throw new NotFoundException('Room not found');
      }

      return room;
    } catch (error) {
      this.logger.error(`Error finding room: ${error.message}`);
      throw error;
    }
  }

  async update(id: string, updateRoomDto: UpdateRoomDto) {
    try {
      const existingRoom = await this.prisma.room.findUnique({
        where: { id },
      });

      if (!existingRoom) {
        throw new NotFoundException('Room not found');
      }

      // Se o número do quarto mudou, atualizar o código da chave
      let updateData: any = { ...updateRoomDto };
      if (updateRoomDto.number && updateRoomDto.number !== existingRoom.number) {
        updateData.keyCode = `KEY-${updateRoomDto.number}-2024`;
        this.logger.log(`Room number changed, updating key code to: ${updateData.keyCode}`);
      }

      const room = await this.prisma.room.update({
        where: { id },
        data: updateData,
        include: {
          hotel: true,
          roomType: true,
        },
      });

      this.logger.log(`Room updated: ${room.id}`);
      return room;
    } catch (error) {
      this.logger.error(`Error updating room: ${error.message}`);
      throw error;
    }
  }

  async remove(id: string) {
    try {
      const existingRoom = await this.prisma.room.findUnique({
        where: { id },
        include: {
          bookings: {
            where: {
              status: {
                in: ['confirmed', 'checked-in'],
              },
            },
          },
        },
      });

      if (!existingRoom) {
        throw new NotFoundException('Room not found');
      }

      if (existingRoom.bookings.length > 0) {
        throw new BadRequestException('Cannot delete room that has active bookings');
      }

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

  async getRoomAvailability(roomId: string, checkIn: string, checkOut: string) {
    try {
      const room = await this.prisma.room.findUnique({
        where: { id: roomId },
      });

      if (!room) {
        throw new NotFoundException('Room not found');
      }

      const conflictingBookings = await this.prisma.booking.findMany({
        where: {
          roomId,
          status: {
            in: ['confirmed', 'checked-in'],
          },
          OR: [
            {
              checkIn: {
                lte: new Date(checkOut),
              },
              checkOut: {
                gte: new Date(checkIn),
              },
            },
          ],
        },
      });

      return {
        available: conflictingBookings.length === 0,
        conflictingBookings: conflictingBookings.length,
      };
    } catch (error) {
      this.logger.error(`Error checking room availability: ${error.message}`);
      throw error;
    }
  }

  async getRoomsByType(roomTypeId: string) {
    try {
      const rooms = await this.prisma.room.findMany({
        where: {
          roomTypeId,
          isActive: true,
        },
        include: {
          hotel: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      return rooms;
    } catch (error) {
      this.logger.error(`Error finding rooms by type: ${error.message}`);
      throw error;
    }
  }
}
