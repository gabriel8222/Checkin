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
import { ItemsService } from '../services/items.service';
import { CreateItemDto } from '../dto/create-item.dto';
import { UpdateItemDto } from '../dto/update-item.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { ItemEntity } from '../entities/item.entity';

@ApiBearerAuth('JWT-auth')
@ApiTags('items')
@Controller('items')
export class ItemsController {
  private readonly logger = new Logger(ItemsController.name);

  constructor(private readonly itemsService: ItemsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new item' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The item has been successfully created.',
    type: ItemEntity,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data.',
  })
  async create(@Body() createItemDto: CreateItemDto): Promise<ItemEntity> {
    this.logger.log(`Creating item: ${createItemDto.name}`);
    return this.itemsService.create(createItemDto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve all items with pagination' })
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
    description: 'Successfully retrieved items.',
    type: [ItemEntity],
  })
  async findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ): Promise<{ data: ItemEntity[]; meta: any }> {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 10;
    
    this.logger.log(`Retrieving all items (page: ${pageNum}, limit: ${limitNum})`);
    return this.itemsService.findAll(pageNum, limitNum);
  }

  @Get('active')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve all active items' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved active items.',
    type: [ItemEntity],
  })
  async findActive(): Promise<ItemEntity[]> {
    this.logger.log('Retrieving all active items');
    return this.itemsService.findActive();
  }

  @Get('category/:categoryId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve items by category ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved items for category.',
    type: [ItemEntity],
  })
  async findByCategoryId(@Param('categoryId') categoryId: string): Promise<ItemEntity[]> {
    this.logger.log(`Retrieving items for category: ${categoryId}`);
    return this.itemsService.findByCategoryId(categoryId);
  }

  @Get('category/:categoryId/active')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve active items by category ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved active items for category.',
    type: [ItemEntity],
  })
  async findActiveByCategoryId(@Param('categoryId') categoryId: string): Promise<ItemEntity[]> {
    this.logger.log(`Retrieving active items for category: ${categoryId}`);
    return this.itemsService.findActiveByCategoryId(categoryId);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve an item by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved item.',
    type: ItemEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Item not found.',
  })
  async findOne(@Param('id') id: string): Promise<ItemEntity> {
    this.logger.log(`Retrieving item with ID: ${id}`);
    return this.itemsService.findOne(id);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update an item by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The item has been successfully updated.',
    type: ItemEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Item not found.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data.',
  })
  async update(
    @Param('id') id: string,
    @Body() updateItemDto: UpdateItemDto,
  ): Promise<ItemEntity> {
    this.logger.log(`Updating item with ID: ${id}`);
    return this.itemsService.update(id, updateItemDto);
  }

  @Patch(':id/price')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update item price by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The item price has been successfully updated.',
    type: ItemEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Item not found.',
  })
  async updatePrice(
    @Param('id') id: string,
    @Body('price') price: number,
  ): Promise<ItemEntity> {
    this.logger.log(`Updating price for item with ID: ${id} to ${price}`);
    return this.itemsService.updatePrice(id, price);
  }

  @Patch(':id/activate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Activate an item by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The item has been successfully activated.',
    type: ItemEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Item not found.',
  })
  async activate(@Param('id') id: string): Promise<ItemEntity> {
    this.logger.log(`Activating item with ID: ${id}`);
    return this.itemsService.activate(id);
  }

  @Patch(':id/deactivate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Deactivate an item by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The item has been successfully deactivated.',
    type: ItemEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Item not found.',
  })
  async deactivate(@Param('id') id: string): Promise<ItemEntity> {
    this.logger.log(`Deactivating item with ID: ${id}`);
    return this.itemsService.deactivate(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete an item by ID' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'The item has been successfully deleted.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Item not found.',
  })
  async remove(@Param('id') id: string): Promise<void> {
    this.logger.log(`Deleting item with ID: ${id}`);
    await this.itemsService.remove(id);
  }
}



