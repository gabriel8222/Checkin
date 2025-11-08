import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/database/prisma.service';
import { CreateConsumptionDto } from '../dto/create-consumption.dto';
import { UpdateConsumptionDto } from '../dto/update-consumption.dto';
import { ConsumptionEntity } from '../entities/consumption.entity';
import { Prisma, ConsumptionStatus } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ConsumptionsService {
  private readonly logger = new Logger(ConsumptionsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createConsumptionDto: CreateConsumptionDto): Promise<ConsumptionEntity> {
    try {
      // Calculate total price if not provided
      const quantity = createConsumptionDto.quantity || 1;
      const totalPrice = createConsumptionDto.totalPrice || (quantity * createConsumptionDto.unitPrice);

      const consumption = await this.prisma.consumption.create({
        data: {
          bookingId: createConsumptionDto.bookingId,
          hotelId: createConsumptionDto.hotelId,
          guestId: createConsumptionDto.guestId,
          itemId: createConsumptionDto.itemId,
          categoryId: createConsumptionDto.categoryId,
          description: createConsumptionDto.description,
          quantity,
          unitPrice: createConsumptionDto.unitPrice,
          totalPrice,
          currency: createConsumptionDto.currency || 'BRL',
          status: createConsumptionDto.status || ConsumptionStatus.PENDING,
          consumedAt: createConsumptionDto.consumedAt || new Date(),
          registeredBy: createConsumptionDto.registeredBy,
          notes: createConsumptionDto.notes,
          metadata: createConsumptionDto.metadata,
          idempotencyKey: createConsumptionDto.idempotencyKey || uuidv4(),
        },
      });

      this.logger.log(`Consumption created: ${consumption.id}`);
      return new ConsumptionEntity(consumption);
    } catch (error) {
      this.logger.error(`Failed to create consumption: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findAll(
    page: number,
    limit: number,
    where?: any,
  ): Promise<{ data: ConsumptionEntity[]; meta: any }> {
    const [consumptions, total] = await this.prisma.$transaction([
      this.prisma.consumption.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          category: true,
          item: true,
        },
      }),
      this.prisma.consumption.count({ where }),
    ]);

    return {
      data: consumptions.map((consumption: any) => new ConsumptionEntity(consumption)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<ConsumptionEntity> {
    const consumption = await this.prisma.consumption.findUnique({
      where: { id },
      include: {
        category: true,
        item: true,
      },
    });

    if (!consumption) {
      throw new NotFoundException(`Consumption with ID ${id} not found`);
    }

    return new ConsumptionEntity(consumption);
  }

  async findByBookingId(bookingId: string): Promise<ConsumptionEntity[]> {
    const consumptions = await this.prisma.consumption.findMany({
      where: { bookingId },
      orderBy: { consumedAt: 'desc' },
      include: {
        category: true,
        item: true,
      },
    });

    return consumptions.map((consumption: any) => new ConsumptionEntity(consumption));
  }

  async findByGuestId(guestId: string): Promise<ConsumptionEntity[]> {
    const consumptions = await this.prisma.consumption.findMany({
      where: { guestId },
      orderBy: { consumedAt: 'desc' },
      include: {
        category: true,
        item: true,
      },
    });

    return consumptions.map((consumption: any) => new ConsumptionEntity(consumption));
  }

  async findByHotelId(hotelId: string): Promise<ConsumptionEntity[]> {
    const consumptions = await this.prisma.consumption.findMany({
      where: { hotelId },
      orderBy: { consumedAt: 'desc' },
      include: {
        category: true,
        item: true,
      },
    });

    return consumptions.map((consumption: any) => new ConsumptionEntity(consumption));
  }

  async update(id: string, updateConsumptionDto: UpdateConsumptionDto): Promise<ConsumptionEntity> {
    try {
      const existingConsumption = await this.findOne(id);
      
      // Calculate total price if quantity or unit price changed
      const quantity = updateConsumptionDto.quantity || existingConsumption.quantity;
      const unitPrice = updateConsumptionDto.unitPrice || existingConsumption.unitPrice;
      const totalPrice = updateConsumptionDto.totalPrice || (quantity * unitPrice);

      const consumption = await this.prisma.consumption.update({
        where: { id },
        data: {
          itemId: updateConsumptionDto.itemId,
          categoryId: updateConsumptionDto.categoryId,
          description: updateConsumptionDto.description,
          quantity: updateConsumptionDto.quantity,
          unitPrice: updateConsumptionDto.unitPrice,
          totalPrice,
          currency: updateConsumptionDto.currency,
          status: updateConsumptionDto.status,
          consumedAt: updateConsumptionDto.consumedAt,
          registeredBy: updateConsumptionDto.registeredBy,
          notes: updateConsumptionDto.notes,
          metadata: updateConsumptionDto.metadata,
        },
        include: {
          category: true,
          item: true,
        },
      });

      this.logger.log(`Consumption updated: ${consumption.id}`);
      return new ConsumptionEntity(consumption);
    } catch (error) {
      this.logger.error(`Failed to update consumption: ${error.message}`, error.stack);
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await this.prisma.consumption.delete({ where: { id } });
      this.logger.log(`Consumption deleted: ${id}`);
    } catch (error) {
      this.logger.error(`Failed to delete consumption: ${error.message}`, error.stack);
      throw error;
    }
  }

  async getTotalByBooking(bookingId: string): Promise<{ total: number; currency: string }> {
    const result = await this.prisma.consumption.aggregate({
      where: { bookingId },
      _sum: { totalPrice: true },
    });

    const firstConsumption = await this.prisma.consumption.findFirst({
      where: { bookingId },
      select: { currency: true },
    });

    return {
      total: result._sum.totalPrice || 0,
      currency: firstConsumption?.currency || 'BRL',
    };
  }

  async getTotalByGuest(guestId: string): Promise<{ total: number; currency: string }> {
    const result = await this.prisma.consumption.aggregate({
      where: { guestId },
      _sum: { totalPrice: true },
    });

    const firstConsumption = await this.prisma.consumption.findFirst({
      where: { guestId },
      select: { currency: true },
    });

    return {
      total: result._sum.totalPrice || 0,
      currency: firstConsumption?.currency || 'BRL',
    };
  }

  async getTotalByHotel(hotelId: string): Promise<{ total: number; currency: string }> {
    const result = await this.prisma.consumption.aggregate({
      where: { hotelId },
      _sum: { totalPrice: true },
    });

    const firstConsumption = await this.prisma.consumption.findFirst({
      where: { hotelId },
      select: { currency: true },
    });

    return {
      total: result._sum.totalPrice || 0,
      currency: firstConsumption?.currency || 'BRL',
    };
  }
}
