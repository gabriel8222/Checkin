import { Injectable, Logger, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';
import { createHash, randomBytes } from 'crypto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserActivationDto } from './dto/user-activation.dto';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);
  private readonly communicationServiceUrl: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.communicationServiceUrl = this.configService.get('COMMUNICATION_SERVICE_URL') || 'http://localhost:4008';
  }

  async createUser(dto: CreateUserDto) {
    this.logger.log(`Creating user ${dto.email} for hotel ${dto.hotelId}`);

    try {
      // Verificar se o hotel existe (se hotelId foi fornecido)
      if (dto.hotelId && dto.hotelId !== 'default-hotel-id') {
        const hotel = await this.prisma.hotel.findUnique({
          where: { id: dto.hotelId },
        });
        
        if (!hotel) {
          this.logger.warn(`Hotel ${dto.hotelId} not found, creating user without hotel association`);
          // Não falhar, apenas não criar HotelUser
          dto.hotelId = undefined;
        }
      }

      // Verificar se o usuário já existe
      const existingUser = await this.prisma.portalUser.findFirst({
        where: {
          email: dto.email,
        },
      });

      if (existingUser) {
        throw new ConflictException('Usuário já existe com este email');
      }
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      this.logger.error(`Error in pre-validation: ${error.message}`);
      // Continue mesmo com erro de validação
    }

    // Gerar senha temporária e token de ativação
    const tempPassword = this.generateTempPassword();
    const activationToken = this.generateActivationToken();
    const hashedTempPassword = createHash('sha256').update(tempPassword).digest('hex');

    // Criar usuário no banco usando transação
    const user = await this.prisma.$transaction(async (prisma) => {
      // Criar PortalUser
      const portalUser = await prisma.portalUser.create({
        data: {
          name: dto.name,
          email: dto.email,
          password: hashedTempPassword,
          role: dto.role,
          permissions: this.getDefaultPermissions(dto.role),
          isActive: false, // Usuário será ativado quando definir senha
          lastLogin: null,
        },
      });

      // Criar HotelUser (relacionamento)
      if (dto.hotelId) {
        await prisma.hotelUser.create({
          data: {
            hotelId: dto.hotelId,
            userId: portalUser.id,
            role: dto.role,
            permissions: this.getDefaultPermissions(dto.role),
            isActive: false,
          },
        });
      }

      return portalUser;
    });

    // Se solicitado, enviar email de convite
    if (dto.sendInvitationEmail !== false) {
      await this.sendUserInvitationEmail(user, tempPassword);
    }

    // Retornar dados do usuário (sem senha)
    const { password, ...userWithoutSensitiveData } = user;
    
    return {
      ...userWithoutSensitiveData,
      tempPassword: dto.sendInvitationEmail !== false ? tempPassword : undefined,
    };
  }

  async updateUser(id: string, dto: UpdateUserDto) {
    this.logger.log(`Updating user ${id}`);

    const existingUser = await this.prisma.portalUser.findUnique({
      where: { id },
    });

    if (!existingUser) {
      throw new NotFoundException('Usuário não encontrado');
    }

    // Se estiver alterando o email, verificar se já existe outro usuário com este email
    if (dto.email && dto.email !== existingUser.email) {
      const emailExists = await this.prisma.portalUser.findFirst({
        where: {
          email: dto.email,
          id: { not: id },
        },
      });

      if (emailExists) {
        throw new ConflictException('Email já está em uso por outro usuário');
      }
    }

    const updatedUser = await this.prisma.portalUser.update({
      where: { id },
      data: {
        ...dto,
        updatedAt: new Date(),
      },
    });

    const { password, ...userWithoutSensitiveData } = updatedUser;
    return userWithoutSensitiveData;
  }

  async deleteUser(id: string) {
    this.logger.log(`Deleting user ${id}`);

    const existingUser = await this.prisma.portalUser.findUnique({
      where: { id },
    });

    if (!existingUser) {
      throw new NotFoundException('Usuário não encontrado');
    }

    await this.prisma.portalUser.delete({
      where: { id },
    });

    return { message: 'Usuário excluído com sucesso' };
  }

  async toggleUserStatus(id: string, isActive: boolean) {
    this.logger.log(`Toggling user ${id} status to ${isActive}`);

    const existingUser = await this.prisma.portalUser.findUnique({
      where: { id },
    });

    if (!existingUser) {
      throw new NotFoundException('Usuário não encontrado');
    }

    const updatedUser = await this.prisma.portalUser.update({
      where: { id },
      data: {
        isActive,
        updatedAt: new Date(),
      },
    });

    const { password, ...userWithoutSensitiveData } = updatedUser;
    return userWithoutSensitiveData;
  }

  async getUsersByHotel(hotelId: string, filters?: {
    role?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    this.logger.log(`Getting users for hotel: ${hotelId}`);
    
    const where: any = {};
    
    // Se hotelId for válido e não for default, filtrar por hotel
    if (hotelId && hotelId !== 'default-hotel-id') {
      where.hotelUsers = {
        some: {
          hotelId: hotelId,
        },
      };
    }
    // Se for default-hotel-id ou não especificado, retornar TODOS os usuários
    else {
      this.logger.log('Using default hotel, returning all users');
    }

    if (filters?.role) {
      where.role = filters.role;
    }

    if (filters?.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { email: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const page = filters?.page || 1;
    const limit = filters?.limit || 10;
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      this.prisma.portalUser.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
          lastLogin: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      this.prisma.portalUser.count({ where }),
    ]);

    return {
      users,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getUserById(id: string) {
    const user = await this.prisma.portalUser.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        permissions: true,
        lastLogin: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    return user;
  }

  async activateUser(dto: UserActivationDto) {
    this.logger.log(`Activating user ${dto.email}`);

    const user = await this.prisma.portalUser.findFirst({
      where: {
        email: dto.email,
        isActive: false,
      },
    });

    if (!user) {
      throw new NotFoundException('Token de ativação inválido ou expirado');
    }

    // Verificar se o token não expirou (24 horas)
    const tokenAge = Date.now() - user.createdAt.getTime();
    const maxAge = 24 * 60 * 60 * 1000; // 24 horas

    if (tokenAge > maxAge) {
      throw new NotFoundException('Token de ativação expirado');
    }

    // Hash da nova senha
    const hashedPassword = createHash('sha256').update(dto.newPassword).digest('hex');

    const updatedUser = await this.prisma.portalUser.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        isActive: true,
        updatedAt: new Date(),
      },
    });

    const { password, ...userWithoutSensitiveData } = updatedUser;
    return userWithoutSensitiveData;
  }

  async resendInvitationEmail(userId: string) {
    this.logger.log(`Resending invitation email for user ${userId}`);

    const user = await this.prisma.portalUser.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    if (user.isActive) {
      throw new ConflictException('Usuário já está ativo');
    }

    // Gerar nova senha temporária
    const tempPassword = this.generateTempPassword();
    const hashedTempPassword = createHash('sha256').update(tempPassword).digest('hex');

    // Atualizar usuário com nova senha temporária
    await this.prisma.portalUser.update({
      where: { id: userId },
      data: {
        password: hashedTempPassword,
        updatedAt: new Date(),
      },
    });

    // Enviar email
    await this.sendUserInvitationEmail(user, tempPassword);

    return { message: 'Email de convite reenviado com sucesso' };
  }

  private async sendUserInvitationEmail(user: any, tempPassword: string) {
    try {
      this.logger.log(`Attempting to send invitation email to ${user.email}`);
      
      // Buscar dados do hotel através do relacionamento
      const hotelUser = await this.prisma.hotelUser.findFirst({
        where: { userId: user.id },
        include: { hotel: true },
      });

      const invitationData = {
        name: user.name,
        email: user.email,
        role: user.role,
        hotelName: hotelUser?.hotel?.name || 'Hotel',
        tempPassword, // Incluir senha temporária no email
      };

      // Tentar enviar email com timeout de 3 segundos
      const response = await Promise.race([
        firstValueFrom(
          this.httpService.post(`${this.communicationServiceUrl}/api/v1/email/send-user-invitation`, invitationData)
        ),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Email service timeout')), 3000)
        ),
      ]);

      if ((response as any).data?.success) {
        this.logger.log(`✅ Invitation email sent successfully to ${user.email}`);
      } else {
        this.logger.warn(`⚠️ Email service responded but reported failure for ${user.email}`);
      }
    } catch (error) {
      this.logger.warn(`⚠️ Could not send invitation email to ${user.email}: ${error.message}`);
      // NÃO falhar a criação do usuário se o email falhar
      // O email pode ser reenviado depois usando /resend-invitation
    }
  }

  private generateTempPassword(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  private generateActivationToken(): string {
    return randomBytes(32).toString('hex');
  }

  private getDefaultPermissions(role: string): string[] {
    const permissionsMap: Record<string, string[]> = {
      admin: ['*'], // Admin tem todas as permissões
      manager: ['bookings:read', 'bookings:write', 'users:read', 'rooms:read', 'rooms:write', 'reports:read'],
      receptionist: ['bookings:read', 'bookings:write', 'guests:read', 'guests:write', 'rooms:read'],
      housekeeping: ['rooms:read', 'rooms:write', 'consumptions:read'],
      maintenance: ['rooms:read', 'rooms:write', 'maintenance:read', 'maintenance:write'],
    };

    return permissionsMap[role] || ['read'];
  }

  async getUserWithHotel(userId: string) {
    this.logger.log(`Getting user with hotel info for userId: ${userId}`);

    try {
      // Buscar usuário com informações do hotel
      const userWithHotel = await this.prisma.portalUser.findUnique({
        where: { id: userId },
        include: {
          hotelUsers: {
            include: {
              hotel: {
                select: {
                  id: true,
                  name: true,
                  cnpj: true,
                },
              },
            },
          },
        },
      });

      if (!userWithHotel) {
        return null;
      }

      // Retornar dados formatados
      return {
        id: userWithHotel.id,
        email: userWithHotel.email,
        name: userWithHotel.name,
        role: userWithHotel.role,
        roles: [userWithHotel.role],
        permissions: userWithHotel.permissions,
        isActive: userWithHotel.isActive,
        lastLogin: userWithHotel.lastLogin,
        createdAt: userWithHotel.createdAt,
        updatedAt: userWithHotel.updatedAt,
        hotel: userWithHotel.hotelUsers?.[0]?.hotel || null,
      };
    } catch (error) {
      this.logger.error(`Error getting user with hotel info for userId ${userId}:`, error);
      throw error;
    }
  }
}
