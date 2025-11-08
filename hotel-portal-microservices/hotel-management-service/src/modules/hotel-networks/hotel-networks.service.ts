import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class HotelNetworksService {
  private readonly logger = new Logger(HotelNetworksService.name);

  constructor(private readonly prisma: PrismaService) {}

  async findAll(limit: number = 100): Promise<any> {
    try {
      const networks = await this.prisma.hotelNetwork.findMany({
        take: limit,
        include: {
          hotels: {
            select: {
              id: true,
              name: true,
              isActive: true,
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      return {
        data: networks.map(network => ({
          id: network.id,
          name: network.name,
          description: network.description,
          isActive: network.isActive,
          hotelCount: network.hotels.length,
          hotels: network.hotels,
          createdAt: network.createdAt,
          updatedAt: network.updatedAt,
        }))
      };
    } catch (error) {
      this.logger.error('Failed to retrieve hotel networks:', error);
      throw error;
    }
  }

  async findOne(id: string): Promise<any> {
    try {
      const network = await this.prisma.hotelNetwork.findUnique({
        where: { id },
        include: {
          hotels: true
        }
      });

      if (!network) {
        throw new Error('Hotel network not found');
      }

      return {
        data: network
      };
    } catch (error) {
      this.logger.error(`Failed to retrieve hotel network ${id}:`, error);
      throw error;
    }
  }

  async create(data: any): Promise<any> {
    try {
      const network = await this.prisma.hotelNetwork.create({
        data: {
          name: data.name,
          description: data.description,
          isActive: data.isActive !== undefined ? data.isActive : true,
        }
      });

      return {
        data: network
      };
    } catch (error) {
      this.logger.error('Failed to create hotel network:', error);
      throw error;
    }
  }
}


