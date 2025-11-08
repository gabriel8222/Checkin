import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import { CreateHotelDto } from '../dto/create-hotel.dto';
import { UpdateHotelDto } from '../dto/update-hotel.dto';
import { HotelEntity } from '../entities/hotel.entity';
// import { Prisma } from '@prisma/client';

@Injectable()
export class HotelsService {
  private readonly logger = new Logger(HotelsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createHotelDto: CreateHotelDto): Promise<HotelEntity> {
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
          description: createHotelDto.description,
          website: createHotelDto.website,
          amenities: createHotelDto.amenities || [],
          // rating: createHotelDto.rating, // Campo não existe no schema
          // config: createHotelDto.config || {}, // Campo não existe no schema
          isActive: createHotelDto.isActive ?? true,
          // metadata: createHotelDto.metadata || {}, // Campo não existe no schema
        },
      });

      this.logger.log(`Hotel created: ${hotel.id}`);
      return new HotelEntity(hotel);
    } catch (error) {
      this.logger.error(`Failed to create hotel: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findAll(
    page: number,
    limit: number,
    where?: any,
  ): Promise<{ data: HotelEntity[]; meta: any }> {
    try {
      const [hotels, total] = await this.prisma.$transaction([
        this.prisma.hotel.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.hotel.count({ where }),
      ]);

      return {
        data: hotels.map((hotel: any) => new HotelEntity(hotel)),
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      this.logger.error(`Failed to find hotels: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findOne(id: string): Promise<HotelEntity> {
    try {
      const hotel = await this.prisma.hotel.findUnique({
        where: { id },
      });

      if (!hotel) {
        throw new NotFoundException(`Hotel with ID ${id} not found`);
      }

      return new HotelEntity(hotel);
    } catch (error) {
      this.logger.error(`Failed to find hotel: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findByCnpj(cnpj: string): Promise<HotelEntity> {
    try {
      const hotel = await this.prisma.hotel.findUnique({
        where: { cnpj },
      });

      if (!hotel) {
        throw new NotFoundException(`Hotel with CNPJ ${cnpj} not found`);
      }

      return new HotelEntity(hotel);
    } catch (error) {
      this.logger.error(`Failed to find hotel by CNPJ: ${error.message}`, error.stack);
      throw error;
    }
  }

  async update(id: string, updateHotelDto: UpdateHotelDto): Promise<HotelEntity> {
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
          description: updateHotelDto.description,
          website: updateHotelDto.website,
          amenities: updateHotelDto.amenities,
          // rating: updateHotelDto.rating, // Campo não existe no schema
          // config: updateHotelDto.config, // Campo não existe no schema
          isActive: updateHotelDto.isActive,
          // metadata: updateHotelDto.metadata, // Campo não existe no schema
        },
      });

      this.logger.log(`Hotel updated: ${hotel.id}`);
      return new HotelEntity(hotel);
    } catch (error) {
      this.logger.error(`Failed to update hotel: ${error.message}`, error.stack);
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await this.prisma.hotel.delete({
        where: { id },
      });

      this.logger.log(`Hotel deleted: ${id}`);
    } catch (error) {
      this.logger.error(`Failed to delete hotel: ${error.message}`, error.stack);
      throw error;
    }
  }

  async activate(id: string): Promise<HotelEntity> {
    try {
      const hotel = await this.prisma.hotel.update({
        where: { id },
        data: { isActive: true },
      });

      this.logger.log(`Hotel activated: ${hotel.id}`);
      return new HotelEntity(hotel);
    } catch (error) {
      this.logger.error(`Failed to activate hotel: ${error.message}`, error.stack);
      throw error;
    }
  }

  async deactivate(id: string): Promise<HotelEntity> {
    try {
      const hotel = await this.prisma.hotel.update({
        where: { id },
        data: { isActive: false },
      });

      this.logger.log(`Hotel deactivated: ${hotel.id}`);
      return new HotelEntity(hotel);
    } catch (error) {
      this.logger.error(`Failed to deactivate hotel: ${error.message}`, error.stack);
      throw error;
    }
  }

  async searchHotels(query: string, limit: number = 10): Promise<HotelEntity[]> {
    try {
      const hotels = await this.prisma.hotel.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { city: { contains: query, mode: 'insensitive' } },
            { state: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
          ],
          isActive: true,
        },
        take: limit,
        orderBy: { name: 'asc' },
      });

      return hotels.map((hotel: any) => new HotelEntity(hotel));
    } catch (error) {
      this.logger.error(`Failed to search hotels: ${error.message}`, error.stack);
      throw error;
    }
  }

  async count(where?: any): Promise<number> {
    try {
      return await this.prisma.hotel.count({ where });
    } catch (error) {
      this.logger.error(`Failed to count hotels: ${error.message}`, error.stack);
      throw error;
    }
  }
}
