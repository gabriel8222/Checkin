import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class PortalUsersService {
  private readonly logger = new Logger(PortalUsersService.name);

  constructor(private readonly prisma: PrismaService) {}

  async findAll(page: number, limit: number): Promise<any> {
    try {
      const [users, total] = await this.prisma.$transaction([
        this.prisma.portalUser.findMany({
          skip: (page - 1) * limit,
          take: limit,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            permissions: true,
            isActive: true,
            lastLogin: true,
            createdAt: true,
            updatedAt: true,
            // Não retornar password
          }
        }),
        this.prisma.portalUser.count(),
      ]);

      return {
        data: users,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      this.logger.error('Failed to retrieve portal users:', error);
      throw error;
    }
  }

  async findOne(id: string): Promise<any> {
    try {
      const user = await this.prisma.portalUser.findUnique({
        where: { id },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          permissions: true,
          isActive: true,
          lastLogin: true,
          createdAt: true,
          updatedAt: true,
        }
      });

      if (!user) {
        throw new NotFoundException('Portal user not found');
      }

      return { data: user };
    } catch (error) {
      this.logger.error(`Failed to retrieve portal user ${id}:`, error);
      throw error;
    }
  }

  async create(data: any): Promise<any> {
    try {
      const user = await this.prisma.portalUser.create({
        data: {
          email: data.email,
          password: data.password, // TODO: Hash password
          name: data.name,
          role: data.role || 'user',
          permissions: data.permissions || [],
          isActive: data.isActive !== undefined ? data.isActive : true,
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          permissions: true,
          isActive: true,
          createdAt: true,
        }
      });

      return { data: user };
    } catch (error) {
      this.logger.error('Failed to create portal user:', error);
      throw error;
    }
  }

  async update(id: string, data: any): Promise<any> {
    try {
      const user = await this.prisma.portalUser.update({
        where: { id },
        data: {
          ...(data.email && { email: data.email }),
          ...(data.name && { name: data.name }),
          ...(data.role && { role: data.role }),
          ...(data.permissions && { permissions: data.permissions }),
          ...(data.isActive !== undefined && { isActive: data.isActive }),
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          permissions: true,
          isActive: true,
          updatedAt: true,
        }
      });

      return { data: user };
    } catch (error) {
      this.logger.error(`Failed to update portal user ${id}:`, error);
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await this.prisma.portalUser.delete({
        where: { id },
      });
    } catch (error) {
      this.logger.error(`Failed to delete portal user ${id}:`, error);
      throw error;
    }
  }
}


