import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/database/prisma.service';
import { CreateCategoryDto } from '../dto/create-category.dto';
import { UpdateCategoryDto } from '../dto/update-category.dto';
import { CategoryEntity } from '../entities/category.entity';
import { Prisma } from '@prisma/client';

@Injectable()
export class CategoriesService {
  private readonly logger = new Logger(CategoriesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createCategoryDto: CreateCategoryDto): Promise<CategoryEntity> {
    try {
      const category = await this.prisma.category.create({
        data: {
          name: createCategoryDto.name,
          displayName: createCategoryDto.displayName,
          description: createCategoryDto.description,
          icon: createCategoryDto.icon,
          color: createCategoryDto.color,
          isActive: createCategoryDto.isActive ?? true,
          sortOrder: createCategoryDto.sortOrder ?? 0,
        },
      });

      this.logger.log(`Category created: ${category.id}`);
      return new CategoryEntity(category);
    } catch (error) {
      this.logger.error(`Failed to create category: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findAll(
    page: number,
    limit: number,
    where?: any,
  ): Promise<{ data: CategoryEntity[]; meta: any }> {
    const [categories, total] = await this.prisma.$transaction([
      this.prisma.category.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { sortOrder: 'asc' },
      }),
      this.prisma.category.count({ where }),
    ]);

    return {
      data: categories.map((category: any) => new CategoryEntity(category)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<CategoryEntity> {
    const category = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    return new CategoryEntity(category);
  }

  async findByName(name: string): Promise<CategoryEntity> {
    const category = await this.prisma.category.findUnique({
      where: { name },
    });

    if (!category) {
      throw new NotFoundException(`Category with name ${name} not found`);
    }

    return new CategoryEntity(category);
  }

  async findActive(): Promise<CategoryEntity[]> {
    const categories = await this.prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    });

    return categories.map((category: any) => new CategoryEntity(category));
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto): Promise<CategoryEntity> {
    try {
      const category = await this.prisma.category.update({
        where: { id },
        data: {
          name: updateCategoryDto.name,
          displayName: updateCategoryDto.displayName,
          description: updateCategoryDto.description,
          icon: updateCategoryDto.icon,
          color: updateCategoryDto.color,
          isActive: updateCategoryDto.isActive,
          sortOrder: updateCategoryDto.sortOrder,
        },
      });

      this.logger.log(`Category updated: ${category.id}`);
      return new CategoryEntity(category);
    } catch (error) {
      this.logger.error(`Failed to update category: ${error.message}`, error.stack);
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await this.prisma.category.delete({ where: { id } });
      this.logger.log(`Category deleted: ${id}`);
    } catch (error) {
      this.logger.error(`Failed to delete category: ${error.message}`, error.stack);
      throw error;
    }
  }

  async activate(id: string): Promise<CategoryEntity> {
    try {
      const category = await this.prisma.category.update({
        where: { id },
        data: { isActive: true },
      });

      this.logger.log(`Category activated: ${category.id}`);
      return new CategoryEntity(category);
    } catch (error) {
      this.logger.error(`Failed to activate category: ${error.message}`, error.stack);
      throw error;
    }
  }

  async deactivate(id: string): Promise<CategoryEntity> {
    try {
      const category = await this.prisma.category.update({
        where: { id },
        data: { isActive: false },
      });

      this.logger.log(`Category deactivated: ${category.id}`);
      return new CategoryEntity(category);
    } catch (error) {
      this.logger.error(`Failed to deactivate category: ${error.message}`, error.stack);
      throw error;
    }
  }
}
