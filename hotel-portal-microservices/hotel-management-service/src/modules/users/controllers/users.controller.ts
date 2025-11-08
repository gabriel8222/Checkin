import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
  Logger,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from '../users.service';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { UserActivationDto } from '../dto/user-activation.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { UserEntity } from '../entities/user.entity';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';

@ApiBearerAuth('JWT-auth')
@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  private readonly logger = new Logger(UsersController.name);

  constructor(private readonly usersService: UsersService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new user' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'User created successfully.',
    type: UserEntity,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data.',
  })
  async create(@Body() createUserDto: CreateUserDto): Promise<UserEntity> {
    this.logger.log(`Creating user: ${createUserDto.name}`);
    return this.usersService.createUser(createUserDto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve users by hotel' })
  @ApiQuery({ name: 'hotelId', description: 'Hotel ID', required: true })
  @ApiQuery({ name: 'page', description: 'Page number', required: false })
  @ApiQuery({ name: 'limit', description: 'Items per page', required: false })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved users.',
  })
  async findByHotel(
    @Query('hotelId') hotelId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    this.logger.log(`Retrieving users for hotel: ${hotelId}`);
    return this.usersService.getUsersByHotel(hotelId, { page, limit });
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve a user by ID' })
  @ApiParam({ name: 'id', description: 'User ID', example: 'uuid-string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved user.',
    type: UserEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found.',
  })
  async findOne(@Param('id') id: string): Promise<UserEntity> {
    this.logger.log(`Retrieving user with ID: ${id}`);
    return this.usersService.getUserById(id);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update a user' })
  @ApiParam({ name: 'id', description: 'User ID', example: 'uuid-string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User updated successfully.',
    type: UserEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found.',
  })
  async update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<UserEntity> {
    this.logger.log(`Updating user with ID: ${id}`);
    return this.usersService.updateUser(id, updateUserDto);
  }

  @Patch(':id/activate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Activate a user' })
  @ApiParam({ name: 'id', description: 'User ID', example: 'uuid-string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User activated successfully.',
    type: UserEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found.',
  })
  async activate(@Param('id') id: string): Promise<UserEntity> {
    this.logger.log(`Activating user with ID: ${id}`);
    return this.usersService.toggleUserStatus(id, true);
  }

  @Patch(':id/deactivate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Deactivate a user' })
  @ApiParam({ name: 'id', description: 'User ID', example: 'uuid-string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User deactivated successfully.',
    type: UserEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found.',
  })
  async deactivate(@Param('id') id: string): Promise<UserEntity> {
    this.logger.log(`Deactivating user with ID: ${id}`);
    return this.usersService.toggleUserStatus(id, false);
  }

  @Post('activate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Activate user account with token' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User activated successfully.',
    type: UserEntity,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid activation data.',
  })
  async activateUser(@Body() userActivationDto: UserActivationDto): Promise<UserEntity> {
    this.logger.log(`Activating user: ${userActivationDto.email}`);
    return this.usersService.activateUser(userActivationDto);
  }

  @Post(':id/resend-invitation')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Resend invitation email to a user' })
  @ApiParam({ name: 'id', description: 'User ID', example: 'uuid-string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Invitation email sent successfully.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found.',
  })
  async resendInvitation(@Param('id') id: string): Promise<{ message: string }> {
    this.logger.log(`Resending invitation email for user: ${id}`);
    return this.usersService.resendInvitationEmail(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a user' })
  @ApiParam({ name: 'id', description: 'User ID', example: 'uuid-string' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'User deleted successfully.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found.',
  })
  async remove(@Param('id') id: string): Promise<void> {
    this.logger.log(`Deleting user with ID: ${id}`);
    await this.usersService.deleteUser(id);
  }
}