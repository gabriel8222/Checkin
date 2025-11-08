import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateRoomTypeDto } from './dto/create-room-type.dto';
import { UpdateRoomTypeDto } from './dto/update-room-type.dto';

@Injectable()
export class RoomTypesService {
  private readonly logger = new Logger(RoomTypesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createRoomTypeDto: CreateRoomTypeDto) {
    try {
      const roomType = await this.prisma.roomType.create({
        data: createRoomTypeDto,
      });

      this.logger.log(`Room type created: ${roomType.id}`);
      return roomType;
    } catch (error) {
      this.logger.error(`Error creating room type: ${error.message}`);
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
          { name: { contains: filters.search, mode: 'insensitive' } },
          { description: { contains: filters.search, mode: 'insensitive' } },
        ];
      }

      if (filters.isActive !== undefined) {
        where.isActive = filters.isActive === 'true';
      }

      const [roomTypes, total] = await Promise.all([
        this.prisma.roomType.findMany({
          where,
          skip,
          take: validLimit,
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.roomType.count({ where }),
      ]);

      return {
        roomTypes,
        pagination: {
          page: validPage,
          limit: validLimit,
          total,
          totalPages: Math.ceil(total / validLimit),
        },
      };
    } catch (error) {
      this.logger.error(`Error finding room types: ${error.message}`);
      throw error;
    }
  }

  async findOne(id: string) {
    try {
      const roomType = await this.prisma.roomType.findUnique({
        where: { id },
        include: {
          rooms: {
            select: {
              id: true,
              number: true,
              isActive: true,
            },
          },
        },
      });

      if (!roomType) {
        throw new NotFoundException('Room type not found');
      }

      return roomType;
    } catch (error) {
      this.logger.error(`Error finding room type: ${error.message}`);
      throw error;
    }
  }

  async update(id: string, updateRoomTypeDto: UpdateRoomTypeDto) {
    try {
      const existingRoomType = await this.prisma.roomType.findUnique({
        where: { id },
      });

      if (!existingRoomType) {
        throw new NotFoundException('Room type not found');
      }

      const roomType = await this.prisma.roomType.update({
        where: { id },
        data: updateRoomTypeDto,
      });

      this.logger.log(`Room type updated: ${roomType.id}`);
      return roomType;
    } catch (error) {
      this.logger.error(`Error updating room type: ${error.message}`);
      throw error;
    }
  }

  async remove(id: string) {
    try {
      const existingRoomType = await this.prisma.roomType.findUnique({
        where: { id },
        include: {
          rooms: true,
        },
      });

      if (!existingRoomType) {
        throw new NotFoundException('Room type not found');
      }

      if (existingRoomType.rooms.length > 0) {
        throw new BadRequestException('Cannot delete room type that has associated rooms');
      }

      await this.prisma.roomType.delete({
        where: { id },
      });

      this.logger.log(`Room type deleted: ${id}`);
      return { message: 'Room type deleted successfully' };
    } catch (error) {
      this.logger.error(`Error deleting room type: ${error.message}`);
      throw error;
    }
  }
}
