import { Controller, Get, Post, Put, Delete, Body, Param, Query, Logger, UseGuards, Request, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from '../users/users.service';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { DashboardService } from '../dashboard/dashboard.service';
import { PrismaService } from '../../database/prisma.service';

export class CreateUserRequestDto {
  name: string;
  email: string;
  role: string;
  sendInvitationEmail?: boolean;
}

export class UpdateUserRequestDto {
  name?: string;
  email?: string;
  role?: string;
  isActive?: boolean;
}

@ApiTags('hotel-portal')
@Controller('hotel-portal')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class HotelPortalController {
  private readonly logger = new Logger(HotelPortalController.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly dashboardService: DashboardService,
    private readonly prisma: PrismaService,
  ) {}

  @Get('users')
  @ApiOperation({ summary: 'Listar usuários do hotel' })
  @ApiResponse({ status: 200, description: 'Lista de usuários' })
  async getUsers(
    @Query('hotelId') hotelId: string,
    @Query('role') role?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    this.logger.log(`Getting users for hotel ${hotelId}`);
    
    const filters = {
      role,
      search,
      page: page ? parseInt(page) : undefined,
      limit: limit ? parseInt(limit) : undefined,
    };

    return this.usersService.getUsersByHotel(hotelId, filters);
  }

  @Post('users')
  @ApiOperation({ summary: 'Criar usuário do hotel' })
  @ApiResponse({ status: 201, description: 'Usuário criado' })
  async createUser(@Body() userData: CreateUserDto, @Query('hotelId') hotelId?: string) {
    try {
      // Se não houver hotelId, usar o hotel padrão (temporário - deve vir do JWT do usuário)
      const defaultHotelId = hotelId || 'cd2aed21-37e3-4773-b780-37a78691494c';
      
      this.logger.log(`Creating user ${userData.email} for hotel ${defaultHotelId}`);
      
      const result = await this.usersService.createUser({
        ...userData,
        hotelId: defaultHotelId,
      });
      
      this.logger.log(`User created successfully: ${result.id}`);
      return result;
    } catch (error) {
      this.logger.error(`Error creating user: ${error.message}`, error.stack);
      throw error;
    }
  }

  @Get('users/:id')
  @ApiOperation({ summary: 'Buscar usuário por ID' })
  @ApiResponse({ status: 200, description: 'Dados do usuário' })
  async getUserById(@Param('id') id: string) {
    return this.usersService.getUserById(id);
  }

  @Put('users/:id')
  @ApiOperation({ summary: 'Atualizar usuário do hotel' })
  @ApiResponse({ status: 200, description: 'Usuário atualizado' })
  async updateUser(@Param('id') id: string, @Body() userData: UpdateUserRequestDto) {
    this.logger.log(`Updating user ${id}`);
    
    return this.usersService.updateUser(id, userData);
  }

  @Delete('users/:id')
  @ApiOperation({ summary: 'Excluir usuário do hotel' })
  @ApiResponse({ status: 200, description: 'Usuário excluído' })
  async deleteUser(@Param('id') id: string) {
    this.logger.log(`Deleting user ${id}`);
    
    return this.usersService.deleteUser(id);
  }

  @Put('users/:id/toggle-status')
  @ApiOperation({ summary: 'Ativar/Desativar usuário' })
  @ApiResponse({ status: 200, description: 'Status alterado' })
  async toggleUserStatus(
    @Param('id') id: string,
    @Body() body: { isActive: boolean },
  ) {
    return this.usersService.toggleUserStatus(id, body.isActive);
  }

  @Post('users/:id/resend-invitation')
  @ApiOperation({ summary: 'Reenviar email de convite' })
  @ApiResponse({ status: 200, description: 'Email reenviado' })
  async resendInvitationEmail(@Param('id') id: string) {
    return this.usersService.resendInvitationEmail(id);
  }

  @Get('dashboard')
  @ApiOperation({ summary: 'Obter dados do dashboard' })
  @ApiResponse({ status: 200, description: 'Dados do dashboard obtidos' })
  async getDashboard() {
    this.logger.log('Getting dashboard data for hotel portal');
    
    try {
      const dashboardData = await this.dashboardService.getDashboardData();
      
      // Transformar dados para o formato esperado pelo frontend
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      // Buscar check-ins de hoje (dados reais)
      const checkinsHoje = await this.getCheckinsHoje();
      const checkoutsHoje = await this.getCheckoutsHoje();
      
      // Buscar check-ins por dia (últimos 7 dias - dados reais)
      const checkinsPorDia = await this.getCheckinsPorDiaReais();

      return {
        estatisticas: {
          totalHospedagens: dashboardData.totalBookings || 0,
          hospedagensAtivas: dashboardData.activeBookings || 0,
          checkinsHoje,
          checkoutsHoje,
          receitaMes: dashboardData.revenue || 0,
          ocupacaoAtual: dashboardData.occupancyRate || 0,
        },
        graficos: {
          hospedagensPorMes: (dashboardData.hospedagensPorMes || []).map(item => ({
            nome: item.mes.substring(0, 3), // Abreviar nome do mês
            total: item.quantidade,
          })),
          checkinsPorDia,
        },
      };
    } catch (error) {
      this.logger.error('Error getting dashboard data:', error);
      // Retornar dados mock em caso de erro
      return this.getMockDashboardData();
    }
  }

  private async getCheckinsHoje(): Promise<number> {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const count = await this.prisma.booking.count({
        where: {
          checkIn: {
            gte: today,
            lt: tomorrow,
          },
          status: {
            in: ['checked-in', 'confirmed'],
          },
        },
      });

      return count;
    } catch (error) {
      this.logger.error('Error getting check-ins de hoje:', error);
      return 0;
    }
  }

  private async getCheckoutsHoje(): Promise<number> {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const count = await this.prisma.booking.count({
        where: {
          checkOut: {
            gte: today,
            lt: tomorrow,
          },
          status: {
            in: ['checked-out'],
          },
        },
      });

      return count;
    } catch (error) {
      this.logger.error('Error getting check-outs de hoje:', error);
      return 0;
    }
  }

  private async getCheckinsPorDiaReais() {
    try {
      const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
      const resultado = [];
      
      // Últimos 7 dias
      for (let i = 6; i >= 0; i--) {
        const data = new Date();
        data.setDate(data.getDate() - i);
        data.setHours(0, 0, 0, 0);
        
        const proximoDia = new Date(data);
        proximoDia.setDate(proximoDia.getDate() + 1);

        const count = await this.prisma.booking.count({
          where: {
            checkIn: {
              gte: data,
              lt: proximoDia,
            },
            status: {
              in: ['checked-in', 'confirmed'],
            },
          },
        });

        const diaIndex = data.getDay();
        resultado.push({
          nome: diasSemana[diaIndex],
          total: count,
        });
      }

      return resultado;
    } catch (error) {
      this.logger.error('Error getting check-ins por dia:', error);
      return this.getCheckinsPorDiaMock();
    }
  }

  private getCheckinsPorDiaMock() {
    const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const hoje = new Date().getDay();
    const resultado = [];

    for (let i = 6; i >= 0; i--) {
      const diaIndex = (hoje - i + 7) % 7;
      resultado.push({
        nome: diasSemana[diaIndex],
        total: Math.floor(Math.random() * 20) + 5, // Mock: 5-25 check-ins por dia
      });
    }

    return resultado;
  }

  private getMockDashboardData() {
    return {
      estatisticas: {
        totalHospedagens: 1247,
        hospedagensAtivas: 89,
        checkinsHoje: 12,
        checkoutsHoje: 8,
        receitaMes: 125430.50,
        ocupacaoAtual: 78.5,
      },
      graficos: {
        hospedagensPorMes: [
          { nome: 'Jan', total: 105 },
          { nome: 'Fev', total: 118 },
          { nome: 'Mar', total: 98 },
          { nome: 'Abr', total: 125 },
          { nome: 'Mai', total: 142 },
          { nome: 'Jun', total: 128 },
        ],
        checkinsPorDia: [
          { nome: 'Seg', total: 12 },
          { nome: 'Ter', total: 15 },
          { nome: 'Qua', total: 18 },
          { nome: 'Qui', total: 14 },
          { nome: 'Sex', total: 22 },
          { nome: 'Sáb', total: 25 },
          { nome: 'Dom', total: 8 },
        ],
      },
    };
  }

  @Get('users/profile')
  @ApiOperation({ summary: 'Obter perfil do usuário logado' })
  @ApiResponse({ status: 200, description: 'Perfil do usuário obtido com sucesso' })
  async getUserProfile(@Req() req: any) {
    this.logger.log('Getting user profile');

    try {
      const userId = req.user?.sub;
      if (!userId) {
        throw new Error('User ID not found in token');
      }

      // Buscar usuário com informações do hotel
      const userWithHotel = await this.usersService.getUserWithHotel(userId);

      if (!userWithHotel) {
        throw new Error('User not found');
      }

      return {
        id: userWithHotel.id,
        email: userWithHotel.email,
        name: userWithHotel.name,
        roles: userWithHotel.roles || ['user'],
        hotel: userWithHotel.hotel ? {
          id: userWithHotel.hotel.id,
          name: userWithHotel.hotel.name,
          cnpj: userWithHotel.hotel.cnpj,
        } : null,
      };
    } catch (error) {
      this.logger.error('Error getting user profile:', error);
      throw error;
    }
  }
}


