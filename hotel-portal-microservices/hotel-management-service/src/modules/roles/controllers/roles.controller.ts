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
import { RolesService } from '../services/roles.service';
import { CreateRoleDto } from '../dto/create-role.dto';
import { UpdateRoleDto } from '../dto/update-role.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { RoleEntity } from '../entities/role.entity';

@ApiBearerAuth('JWT-auth')
@ApiTags('roles')
@Controller('roles')
export class RolesController {
  private readonly logger = new Logger(RolesController.name);

  constructor(private readonly rolesService: RolesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new role' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The role has been successfully created.',
    type: RoleEntity,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data.',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized access.',
  })
  async create(@Body() createRoleDto: CreateRoleDto): Promise<RoleEntity> {
    this.logger.log(`Creating role: ${createRoleDto.name}`);
    return this.rolesService.create(createRoleDto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve all roles with pagination' })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search query for role name or display name',
  })
  @ApiQuery({
    name: 'department',
    required: false,
    type: String,
    description: 'Filter by department',
  })
  @ApiQuery({
    name: 'isActive',
    required: false,
    type: Boolean,
    description: 'Filter by active status',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved roles.',
    type: [RoleEntity],
  })
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
    @Query('department') department?: string,
    @Query('isActive') isActive?: boolean,
  ): Promise<{ data: RoleEntity[]; meta: any }> {
    this.logger.log(`Retrieving roles (page: ${page}, limit: ${limit})`);

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { displayName: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (department) {
      where.department = { contains: department, mode: 'insensitive' };
    }

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    return this.rolesService.findAll(page, limit, where);
  }

  @Get('active')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve all active roles' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved active roles.',
    type: [RoleEntity],
  })
  async getActiveRoles(): Promise<RoleEntity[]> {
    this.logger.log('Retrieving active roles');
    return this.rolesService.getActiveRoles();
  }

  @Get('department/:department')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve roles by department' })
  @ApiParam({
    name: 'department',
    description: 'Department name',
    example: 'front-desk',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved roles.',
    type: [RoleEntity],
  })
  async findByDepartment(@Param('department') department: string): Promise<RoleEntity[]> {
    this.logger.log(`Retrieving roles for department: ${department}`);
    return this.rolesService.findByDepartment(department);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve a role by ID' })
  @ApiParam({
    name: 'id',
    description: 'Role ID',
    example: 'uuid-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved role.',
    type: RoleEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Role not found.',
  })
  async findOne(@Param('id') id: string): Promise<RoleEntity> {
    this.logger.log(`Retrieving role with ID: ${id}`);
    return this.rolesService.findOne(id);
  }

  @Get('name/:name')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve a role by name' })
  @ApiParam({
    name: 'name',
    description: 'Role name',
    example: 'receptionist',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved role.',
    type: RoleEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Role not found.',
  })
  async findByName(@Param('name') name: string): Promise<RoleEntity> {
    this.logger.log(`Retrieving role with name: ${name}`);
    return this.rolesService.findByName(name);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update a role by ID' })
  @ApiParam({
    name: 'id',
    description: 'Role ID',
    example: 'uuid-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The role has been successfully updated.',
    type: RoleEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Role not found.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data.',
  })
  async update(
    @Param('id') id: string,
    @Body() updateRoleDto: UpdateRoleDto,
  ): Promise<RoleEntity> {
    this.logger.log(`Updating role with ID: ${id}`);
    return this.rolesService.update(id, updateRoleDto);
  }

  @Patch(':id/activate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Activate a role' })
  @ApiParam({
    name: 'id',
    description: 'Role ID',
    example: 'uuid-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The role has been successfully activated.',
    type: RoleEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Role not found.',
  })
  async activate(@Param('id') id: string): Promise<RoleEntity> {
    this.logger.log(`Activating role with ID: ${id}`);
    return this.rolesService.activate(id);
  }

  @Patch(':id/deactivate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Deactivate a role' })
  @ApiParam({
    name: 'id',
    description: 'Role ID',
    example: 'uuid-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The role has been successfully deactivated.',
    type: RoleEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Role not found.',
  })
  async deactivate(@Param('id') id: string): Promise<RoleEntity> {
    this.logger.log(`Deactivating role with ID: ${id}`);
    return this.rolesService.deactivate(id);
  }

  @Patch(':id/permissions')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update role permissions' })
  @ApiParam({
    name: 'id',
    description: 'Role ID',
    example: 'uuid-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The role permissions have been successfully updated.',
    type: RoleEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Role not found.',
  })
  async updatePermissions(
    @Param('id') id: string,
    @Body('permissions') permissions: string[],
  ): Promise<RoleEntity> {
    this.logger.log(`Updating permissions for role with ID: ${id}`);
    return this.rolesService.updatePermissions(id, permissions);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a role by ID' })
  @ApiParam({
    name: 'id',
    description: 'Role ID',
    example: 'uuid-string',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'The role has been successfully deleted.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Role not found.',
  })
  async remove(@Param('id') id: string): Promise<void> {
    this.logger.log(`Deleting role with ID: ${id}`);
    await this.rolesService.remove(id);
  }
}



