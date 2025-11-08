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
} from '@nestjs/common';
import { CategoriesService } from '../services/categories.service';
import { CreateCategoryDto } from '../dto/create-category.dto';
import { UpdateCategoryDto } from '../dto/update-category.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { CategoryEntity } from '../entities/category.entity';

@ApiBearerAuth('JWT-auth')
@ApiTags('categories')
@Controller('categories')
export class CategoriesController {
  private readonly logger = new Logger(CategoriesController.name);

  constructor(private readonly categoriesService: CategoriesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new category' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The category has been successfully created.',
    type: CategoryEntity,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data.',
  })
  async create(@Body() createCategoryDto: CreateCategoryDto): Promise<CategoryEntity> {
    this.logger.log(`Creating category: ${createCategoryDto.name}`);
    return this.categoriesService.create(createCategoryDto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve all categories with pagination' })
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
    description: 'Successfully retrieved categories.',
    type: [CategoryEntity],
  })
  async findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ): Promise<{ data: CategoryEntity[]; meta: any }> {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 10;
    
    this.logger.log(`Retrieving all categories (page: ${pageNum}, limit: ${limitNum})`);
    return this.categoriesService.findAll(pageNum, limitNum);
  }

  @Get('active')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve all active categories' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved active categories.',
    type: [CategoryEntity],
  })
  async findActive(): Promise<CategoryEntity[]> {
    this.logger.log('Retrieving all active categories');
    return this.categoriesService.findActive();
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve a category by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved category.',
    type: CategoryEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Category not found.',
  })
  async findOne(@Param('id') id: string): Promise<CategoryEntity> {
    this.logger.log(`Retrieving category with ID: ${id}`);
    return this.categoriesService.findOne(id);
  }

  @Get('name/:name')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve a category by name' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved category.',
    type: CategoryEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Category not found.',
  })
  async findByName(@Param('name') name: string): Promise<CategoryEntity> {
    this.logger.log(`Retrieving category with name: ${name}`);
    return this.categoriesService.findByName(name);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update a category by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The category has been successfully updated.',
    type: CategoryEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Category not found.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data.',
  })
  async update(
    @Param('id') id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ): Promise<CategoryEntity> {
    this.logger.log(`Updating category with ID: ${id}`);
    return this.categoriesService.update(id, updateCategoryDto);
  }

  @Patch(':id/activate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Activate a category by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The category has been successfully activated.',
    type: CategoryEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Category not found.',
  })
  async activate(@Param('id') id: string): Promise<CategoryEntity> {
    this.logger.log(`Activating category with ID: ${id}`);
    return this.categoriesService.activate(id);
  }

  @Patch(':id/deactivate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Deactivate a category by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The category has been successfully deactivated.',
    type: CategoryEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Category not found.',
  })
  async deactivate(@Param('id') id: string): Promise<CategoryEntity> {
    this.logger.log(`Deactivating category with ID: ${id}`);
    return this.categoriesService.deactivate(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a category by ID' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'The category has been successfully deleted.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Category not found.',
  })
  async remove(@Param('id') id: string): Promise<void> {
    this.logger.log(`Deleting category with ID: ${id}`);
    await this.categoriesService.remove(id);
  }
}



