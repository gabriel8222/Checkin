import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Body, 
  Param, 
  Query, 
  Logger,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserActivationDto } from './dto/user-activation.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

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

export class UserActivationRequestDto {
  email: string;
  token: string;
  newPassword: string;
}

@ApiTags('users')
@Controller('api/v1/users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class UsersController {
  private readonly logger = new Logger(UsersController.name);

  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Criar novo usuário' })
  @ApiResponse({ status: 201, description: 'Usuário criado com sucesso' })
  @ApiResponse({ status: 409, description: 'Email já está em uso' })
  async createUser(@Body() createUserDto: CreateUserRequestDto, @Query('hotelId') hotelId: string) {
    this.logger.log(`Creating user ${createUserDto.email} for hotel ${hotelId}`);
    
    const dto: CreateUserDto = {
      ...createUserDto,
      hotelId,
    };

    return this.usersService.createUser(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar usuários do hotel' })
  @ApiQuery({ name: 'hotelId', required: true, description: 'ID do hotel' })
  @ApiQuery({ name: 'role', required: false, description: 'Filtrar por função' })
  @ApiQuery({ name: 'search', required: false, description: 'Buscar por nome ou email' })
  @ApiQuery({ name: 'page', required: false, description: 'Número da página' })
  @ApiQuery({ name: 'limit', required: false, description: 'Itens por página' })
  @ApiResponse({ status: 200, description: 'Lista de usuários' })
  async getUsers(
    @Query('hotelId') hotelId: string,
    @Query('role') role?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const filters = {
      role,
      search,
      page: page ? parseInt(page) : undefined,
      limit: limit ? parseInt(limit) : undefined,
    };

    return this.usersService.getUsersByHotel(hotelId, filters);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar usuário por ID' })
  @ApiResponse({ status: 200, description: 'Dados do usuário' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
  async getUserById(@Param('id') id: string) {
    return this.usersService.getUserById(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Atualizar usuário' })
  @ApiResponse({ status: 200, description: 'Usuário atualizado com sucesso' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
  @ApiResponse({ status: 409, description: 'Email já está em uso' })
  async updateUser(@Param('id') id: string, @Body() updateUserDto: UpdateUserRequestDto) {
    const dto: UpdateUserDto = updateUserDto;
    return this.usersService.updateUser(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Excluir usuário' })
  @ApiResponse({ status: 200, description: 'Usuário excluído com sucesso' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
  async deleteUser(@Param('id') id: string) {
    return this.usersService.deleteUser(id);
  }

  @Put(':id/toggle-status')
  @ApiOperation({ summary: 'Ativar/Desativar usuário' })
  @ApiResponse({ status: 200, description: 'Status alterado com sucesso' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
  async toggleUserStatus(
    @Param('id') id: string,
    @Body() body: { isActive: boolean },
  ) {
    return this.usersService.toggleUserStatus(id, body.isActive);
  }

  @Post('activate')
  @ApiOperation({ summary: 'Ativar usuário com nova senha' })
  @ApiResponse({ status: 200, description: 'Usuário ativado com sucesso' })
  @ApiResponse({ status: 404, description: 'Token inválido ou expirado' })
  async activateUser(@Body() activationDto: UserActivationRequestDto) {
    const dto: UserActivationDto = activationDto;
    return this.usersService.activateUser(dto);
  }

  @Post(':id/resend-invitation')
  @ApiOperation({ summary: 'Reenviar email de convite' })
  @ApiResponse({ status: 200, description: 'Email reenviado com sucesso' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
  @ApiResponse({ status: 409, description: 'Usuário já está ativo' })
  async resendInvitationEmail(@Param('id') id: string) {
    return this.usersService.resendInvitationEmail(id);
  }
}
