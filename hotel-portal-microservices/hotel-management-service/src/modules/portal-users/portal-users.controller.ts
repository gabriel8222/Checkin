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
  ParseIntPipe,
  DefaultValuePipe
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { PortalUsersService } from './portal-users.service';

@ApiTags('portal-users')
@Controller('portal-users')
export class PortalUsersController {
  private readonly logger = new Logger(PortalUsersController.name);

  constructor(private readonly portalUsersService: PortalUsersService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get all portal users' })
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
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved portal users.',
  })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number
  ): Promise<any> {
    this.logger.log(`Retrieving portal users (page: ${page}, limit: ${limit})`);
    return this.portalUsersService.findAll(page, limit);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get portal user by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved portal user.',
  })
  async findOne(@Param('id') id: string): Promise<any> {
    this.logger.log(`Retrieving portal user: ${id}`);
    return this.portalUsersService.findOne(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create portal user' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Portal user created successfully.',
  })
  async create(@Body() data: any): Promise<any> {
    this.logger.log(`Creating portal user: ${data.email}`);
    return this.portalUsersService.create(data);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update portal user' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Portal user updated successfully.',
  })
  async update(@Param('id') id: string, @Body() data: any): Promise<any> {
    this.logger.log(`Updating portal user: ${id}`);
    return this.portalUsersService.update(id, data);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete portal user' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Portal user deleted successfully.',
  })
  async remove(@Param('id') id: string): Promise<void> {
    this.logger.log(`Deleting portal user: ${id}`);
    await this.portalUsersService.remove(id);
  }
}

