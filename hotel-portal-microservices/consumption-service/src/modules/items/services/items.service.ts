import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/database/prisma.service';
import { CreateItemDto } from '../dto/create-item.dto';
import { UpdateItemDto } from '../dto/update-item.dto';
import { ItemEntity } from '../entities/item.entity';
import { Prisma } from '@prisma/client';

@Injectable()
export class ItemsService {
  private readonly logger = new Logger(ItemsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createItemDto: CreateItemDto): Promise<ItemEntity> {
    try {
      const item = await this.prisma.item.create({
        data: {
          categoryId: createItemDto.categoryId,
          name: createItemDto.name,
          description: createItemDto.description,
          unitPrice: createItemDto.unitPrice,
          currency: createItemDto.currency || 'BRL',
          unit: createItemDto.unit || 'unidade',
          isActive: createItemDto.isActive ?? true,
          sortOrder: createItemDto.sortOrder ?? 0,
          metadata: createItemDto.metadata,
        },
      });

      this.logger.log(`Item created: ${item.id}`);
      return new ItemEntity(item);
    } catch (error) {
      this.logger.error(`Failed to create item: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findAll(
    page: number,
    limit: number,
    where?: any,
  ): Promise<{ data: ItemEntity[]; meta: any }> {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.item.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { sortOrder: 'asc' },
        include: {
          category: true,
        },
      }),
      this.prisma.item.count({ where }),
    ]);

    return {
      data: items.map((item: any) => new ItemEntity(item)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<ItemEntity> {
    const item = await this.prisma.item.findUnique({
      where: { id },
      include: {
        category: true,
      },
    });

    if (!item) {
      throw new NotFoundException(`Item with ID ${id} not found`);
    }

    return new ItemEntity(item);
  }

  async findByCategoryId(categoryId: string): Promise<ItemEntity[]> {
    const items = await this.prisma.item.findMany({
      where: { categoryId },
      orderBy: { sortOrder: 'asc' },
      include: {
        category: true,
      },
    });

    return items.map((item: any) => new ItemEntity(item));
  }

  async findActive(): Promise<ItemEntity[]> {
    const items = await this.prisma.item.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: {
        category: true,
      },
    });

    return items.map((item: any) => new ItemEntity(item));
  }

  async findActiveByCategoryId(categoryId: string): Promise<ItemEntity[]> {
    const items = await this.prisma.item.findMany({
      where: { 
        categoryId,
        isActive: true,
      },
      orderBy: { sortOrder: 'asc' },
      include: {
        category: true,
      },
    });

    return items.map((item: any) => new ItemEntity(item));
  }

  async update(id: string, updateItemDto: UpdateItemDto): Promise<ItemEntity> {
    try {
      const item = await this.prisma.item.update({
        where: { id },
        data: {
          categoryId: updateItemDto.categoryId,
          name: updateItemDto.name,
          description: updateItemDto.description,
          unitPrice: updateItemDto.unitPrice,
          currency: updateItemDto.currency,
          unit: updateItemDto.unit,
          isActive: updateItemDto.isActive,
          sortOrder: updateItemDto.sortOrder,
          metadata: updateItemDto.metadata,
        },
        include: {
          category: true,
        },
      });

      this.logger.log(`Item updated: ${item.id}`);
      return new ItemEntity(item);
    } catch (error) {
      this.logger.error(`Failed to update item: ${error.message}`, error.stack);
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await this.prisma.item.delete({ where: { id } });
      this.logger.log(`Item deleted: ${id}`);
    } catch (error) {
      this.logger.error(`Failed to delete item: ${error.message}`, error.stack);
      throw error;
    }
  }

  async activate(id: string): Promise<ItemEntity> {
    try {
      const item = await this.prisma.item.update({
        where: { id },
        data: { isActive: true },
        include: {
          category: true,
        },
      });

      this.logger.log(`Item activated: ${item.id}`);
      return new ItemEntity(item);
    } catch (error) {
      this.logger.error(`Failed to activate item: ${error.message}`, error.stack);
      throw error;
    }
  }

  async deactivate(id: string): Promise<ItemEntity> {
    try {
      const item = await this.prisma.item.update({
        where: { id },
        data: { isActive: false },
        include: {
          category: true,
        },
      });

      this.logger.log(`Item deactivated: ${item.id}`);
      return new ItemEntity(item);
    } catch (error) {
      this.logger.error(`Failed to deactivate item: ${error.message}`, error.stack);
      throw error;
    }
  }

  async updatePrice(id: string, newPrice: number): Promise<ItemEntity> {
    try {
      const item = await this.prisma.item.update({
        where: { id },
        data: { unitPrice: newPrice },
        include: {
          category: true,
        },
      });

      this.logger.log(`Item price updated: ${item.id} - ${newPrice}`);
      return new ItemEntity(item);
    } catch (error) {
      this.logger.error(`Failed to update item price: ${error.message}`, error.stack);
      throw error;
    }
  }
}
