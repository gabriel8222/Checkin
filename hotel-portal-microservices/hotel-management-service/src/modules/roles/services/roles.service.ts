import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import { CreateRoleDto } from '../dto/create-role.dto';
import { UpdateRoleDto } from '../dto/update-role.dto';
import { RoleEntity } from '../entities/role.entity';
// import { Prisma } from '@prisma/client';

@Injectable()
export class RolesService {
  private readonly logger = new Logger(RolesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createRoleDto: CreateRoleDto): Promise<RoleEntity> {
    try {
      const role = await this.prisma.role.create({
        data: {
          name: createRoleDto.name,
          displayName: createRoleDto.displayName,
          description: createRoleDto.description,
          permissions: createRoleDto.permissions || [],
          // level: createRoleDto.level, // Campo não existe no schema
          // department: createRoleDto.department, // Campo não existe no schema
          isActive: createRoleDto.isActive ?? true,
          // metadata: createRoleDto.metadata || {}, // Campo não existe no schema
        },
      });

      this.logger.log(`Role created: ${role.id}`);
      return new RoleEntity(role);
    } catch (error) {
      this.logger.error(`Failed to create role: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findAll(
    page: number,
    limit: number,
    where?: any,
  ): Promise<{ data: RoleEntity[]; meta: any }> {
    try {
      const [roles, total] = await this.prisma.$transaction([
        this.prisma.role.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          orderBy: { name: 'asc' },
        }),
        this.prisma.role.count({ where }),
      ]);

      return {
        data: roles.map((role: any) => new RoleEntity(role)),
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      this.logger.error(`Failed to find roles: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findOne(id: string): Promise<RoleEntity> {
    try {
      const role = await this.prisma.role.findUnique({
        where: { id },
      });

      if (!role) {
        throw new NotFoundException(`Role with ID ${id} not found`);
      }

      return new RoleEntity(role);
    } catch (error) {
      this.logger.error(`Failed to find role: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findByName(name: string): Promise<RoleEntity> {
    try {
      const role = await this.prisma.role.findUnique({
        where: { name },
      });

      if (!role) {
        throw new NotFoundException(`Role with name ${name} not found`);
      }

      return new RoleEntity(role);
    } catch (error) {
      this.logger.error(`Failed to find role by name: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findByDepartment(department: string): Promise<RoleEntity[]> {
    try {
      const roles = await this.prisma.role.findMany({
        where: { 
          // department, // Campo não existe no schema
          isActive: true,
        },
        orderBy: { name: 'asc' },
      });

      return roles.map((role: any) => new RoleEntity(role));
    } catch (error) {
      this.logger.error(`Failed to find roles by department: ${error.message}`, error.stack);
      throw error;
    }
  }

  async update(id: string, updateRoleDto: UpdateRoleDto): Promise<RoleEntity> {
    try {
      const role = await this.prisma.role.update({
        where: { id },
        data: {
          name: updateRoleDto.name,
          displayName: updateRoleDto.displayName,
          description: updateRoleDto.description,
          permissions: updateRoleDto.permissions,
          // level: updateRoleDto.level, // Campo não existe no schema
          // department: updateRoleDto.department, // Campo não existe no schema
          isActive: updateRoleDto.isActive,
          // metadata: updateRoleDto.metadata, // Campo não existe no schema
        },
      });

      this.logger.log(`Role updated: ${role.id}`);
      return new RoleEntity(role);
    } catch (error) {
      this.logger.error(`Failed to update role: ${error.message}`, error.stack);
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await this.prisma.role.delete({
        where: { id },
      });

      this.logger.log(`Role deleted: ${id}`);
    } catch (error) {
      this.logger.error(`Failed to delete role: ${error.message}`, error.stack);
      throw error;
    }
  }

  async activate(id: string): Promise<RoleEntity> {
    try {
      const role = await this.prisma.role.update({
        where: { id },
        data: { isActive: true },
      });

      this.logger.log(`Role activated: ${role.id}`);
      return new RoleEntity(role);
    } catch (error) {
      this.logger.error(`Failed to activate role: ${error.message}`, error.stack);
      throw error;
    }
  }

  async deactivate(id: string): Promise<RoleEntity> {
    try {
      const role = await this.prisma.role.update({
        where: { id },
        data: { isActive: false },
      });

      this.logger.log(`Role deactivated: ${role.id}`);
      return new RoleEntity(role);
    } catch (error) {
      this.logger.error(`Failed to deactivate role: ${error.message}`, error.stack);
      throw error;
    }
  }

  async updatePermissions(id: string, permissions: string[]): Promise<RoleEntity> {
    try {
      const role = await this.prisma.role.update({
        where: { id },
        data: { permissions },
      });

      this.logger.log(`Role permissions updated: ${role.id}`);
      return new RoleEntity(role);
    } catch (error) {
      this.logger.error(`Failed to update role permissions: ${error.message}`, error.stack);
      throw error;
    }
  }

  async getActiveRoles(): Promise<RoleEntity[]> {
    try {
      const roles = await this.prisma.role.findMany({
        where: { isActive: true },
        orderBy: { name: 'asc' },
      });

      return roles.map((role: any) => new RoleEntity(role));
    } catch (error) {
      this.logger.error(`Failed to get active roles: ${error.message}`, error.stack);
      throw error;
    }
  }
}
