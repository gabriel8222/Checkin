import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from '../services/users.service';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';

@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class UsersController {
  private readonly logger = new Logger(UsersController.name);

  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ 
    summary: 'Create a new user',
    description: 'Creates a new user account (admin only)'
  })
  @ApiResponse({
    status: 201,
    description: 'User created successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', example: 'uuid' },
        name: { type: 'string', example: 'John Doe' },
        email: { type: 'string', example: 'john.doe@hotel.com' },
        roles: { type: 'array', items: { type: 'string' }, example: ['user'] },
        isActive: { type: 'boolean', example: true },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  @ApiResponse({ status: 409, description: 'Conflict - User already exists' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async create(@Body() createUserDto: CreateUserDto, @CurrentUser() user: any) {
    this.logger.log(`User creation attempt by: ${user.email}`);
    return this.usersService.create(createUserDto);
  }

  @Get()
  @ApiOperation({ 
    summary: 'Get all users',
    description: 'Retrieves a list of all active users (admin only)'
  })
  @ApiResponse({
    status: 200,
    description: 'List of users retrieved successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'uuid' },
          name: { type: 'string', example: 'John Doe' },
          email: { type: 'string', example: 'john.doe@hotel.com' },
          roles: { type: 'array', items: { type: 'string' }, example: ['user'] },
          isActive: { type: 'boolean', example: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async findAll(@CurrentUser() user: any) {
    this.logger.log(`Users list requested by: ${user.email}`);
    return this.usersService.findAll();
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Get user by ID',
    description: 'Retrieves a specific user by their ID'
  })
  @ApiResponse({
    status: 200,
    description: 'User retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', example: 'uuid' },
        name: { type: 'string', example: 'John Doe' },
        email: { type: 'string', example: 'john.doe@hotel.com' },
        roles: { type: 'array', items: { type: 'string' }, example: ['user'] },
        isActive: { type: 'boolean', example: true },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async findOne(@Param('id') id: string, @CurrentUser() user: any) {
    this.logger.log(`User details requested for ID: ${id} by: ${user.email}`);
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ 
    summary: 'Update user',
    description: 'Updates user information (admin only)'
  })
  @ApiResponse({
    status: 200,
    description: 'User updated successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', example: 'uuid' },
        name: { type: 'string', example: 'John Doe' },
        email: { type: 'string', example: 'john.doe@hotel.com' },
        roles: { type: 'array', items: { type: 'string' }, example: ['user'] },
        isActive: { type: 'boolean', example: true },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 409, description: 'Conflict - Email already taken' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`User update attempt for ID: ${id} by: ${user.email}`);
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @ApiOperation({ 
    summary: 'Deactivate user',
    description: 'Deactivates a user account (soft delete)'
  })
  @ApiResponse({
    status: 200,
    description: 'User deactivated successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'User deactivated successfully' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async remove(@Param('id') id: string, @CurrentUser() user: any) {
    this.logger.log(`User deactivation attempt for ID: ${id} by: ${user.email}`);
    return this.usersService.remove(id);
  }

  @Patch(':id/activate')
  @ApiOperation({ 
    summary: 'Activate user',
    description: 'Activates a previously deactivated user account'
  })
  @ApiResponse({
    status: 200,
    description: 'User activated successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'User activated successfully' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async activate(@Param('id') id: string, @CurrentUser() user: any) {
    this.logger.log(`User activation attempt for ID: ${id} by: ${user.email}`);
    return this.usersService.activate(id);
  }
}
