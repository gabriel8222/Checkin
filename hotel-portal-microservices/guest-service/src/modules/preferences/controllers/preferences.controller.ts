import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseInterceptors,
  ClassSerializerInterceptor,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { PreferencesService } from '../services/preferences.service';
import { CreatePreferenceDto } from '../dto/create-preference.dto';
import { UpdatePreferenceDto } from '../dto/update-preference.dto';
import { GuestPreferenceEntity } from '../entities/guest-preference.entity';
import { PreferenceCategory } from '@prisma/client';

@ApiTags('preferences')
@Controller('preferences')
@UseInterceptors(ClassSerializerInterceptor)
export class PreferencesController {
  constructor(private readonly preferencesService: PreferencesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new guest preference' })
  @ApiResponse({
    status: 201,
    description: 'Preference created successfully',
    type: GuestPreferenceEntity,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async create(@Body() createPreferenceDto: CreatePreferenceDto): Promise<GuestPreferenceEntity> {
    return this.preferencesService.create(createPreferenceDto);
  }

  @Post('upsert')
  @ApiOperation({ summary: 'Create or update a guest preference' })
  @ApiResponse({
    status: 201,
    description: 'Preference upserted successfully',
    type: GuestPreferenceEntity,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async upsert(@Body() createPreferenceDto: CreatePreferenceDto): Promise<GuestPreferenceEntity> {
    return this.preferencesService.upsert(createPreferenceDto);
  }

  @Post('bulk-update/:guestId')
  @ApiOperation({ summary: 'Bulk update guest preferences' })
  @ApiParam({ name: 'guestId', description: 'Guest ID' })
  @ApiResponse({
    status: 200,
    description: 'Preferences updated successfully',
    type: [GuestPreferenceEntity],
  })
  async bulkUpdate(
    @Param('guestId') guestId: string,
    @Body() preferences: Array<{
      category: PreferenceCategory;
      key: string;
      value: string;
      isActive?: boolean;
    }>,
  ): Promise<GuestPreferenceEntity[]> {
    return this.preferencesService.bulkUpdate(guestId, preferences);
  }

  @Get('guest/:guestId')
  @ApiOperation({ summary: 'Get all preferences for a guest' })
  @ApiParam({ name: 'guestId', description: 'Guest ID' })
  @ApiResponse({
    status: 200,
    description: 'Preferences retrieved successfully',
    type: [GuestPreferenceEntity],
  })
  async findByGuestId(@Param('guestId') guestId: string): Promise<GuestPreferenceEntity[]> {
    return this.preferencesService.findByGuestId(guestId);
  }

  @Get('guest/:guestId/category/:category')
  @ApiOperation({ summary: 'Get preferences by category for a guest' })
  @ApiParam({ name: 'guestId', description: 'Guest ID' })
  @ApiParam({ name: 'category', description: 'Preference category', enum: PreferenceCategory })
  @ApiResponse({
    status: 200,
    description: 'Preferences retrieved successfully',
    type: [GuestPreferenceEntity],
  })
  async findByCategory(
    @Param('guestId') guestId: string,
    @Param('category') category: PreferenceCategory,
  ): Promise<GuestPreferenceEntity[]> {
    return this.preferencesService.findByCategory(guestId, category);
  }

  @Get('guest/:guestId/grouped')
  @ApiOperation({ summary: 'Get preferences grouped by category for a guest' })
  @ApiParam({ name: 'guestId', description: 'Guest ID' })
  @ApiResponse({
    status: 200,
    description: 'Grouped preferences retrieved successfully',
  })
  async getPreferencesByCategory(@Param('guestId') guestId: string) {
    return this.preferencesService.getPreferencesByCategory(guestId);
  }

  @Get('guest/:guestId/key')
  @ApiOperation({ summary: 'Get a specific preference by key' })
  @ApiParam({ name: 'guestId', description: 'Guest ID' })
  @ApiQuery({ name: 'category', description: 'Preference category', enum: PreferenceCategory })
  @ApiQuery({ name: 'key', description: 'Preference key' })
  @ApiResponse({
    status: 200,
    description: 'Preference retrieved successfully',
    type: GuestPreferenceEntity,
  })
  async findByKey(
    @Param('guestId') guestId: string,
    @Query('category') category: PreferenceCategory,
    @Query('key') key: string,
  ): Promise<GuestPreferenceEntity | null> {
    return this.preferencesService.findByKey(guestId, category, key);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a preference by ID' })
  @ApiParam({ name: 'id', description: 'Preference ID' })
  @ApiResponse({
    status: 200,
    description: 'Preference retrieved successfully',
    type: GuestPreferenceEntity,
  })
  @ApiResponse({ status: 404, description: 'Preference not found' })
  async findOne(@Param('id') id: string): Promise<GuestPreferenceEntity> {
    return this.preferencesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a preference' })
  @ApiParam({ name: 'id', description: 'Preference ID' })
  @ApiResponse({
    status: 200,
    description: 'Preference updated successfully',
    type: GuestPreferenceEntity,
  })
  @ApiResponse({ status: 404, description: 'Preference not found' })
  async update(
    @Param('id') id: string,
    @Body() updatePreferenceDto: UpdatePreferenceDto,
  ): Promise<GuestPreferenceEntity> {
    return this.preferencesService.update(id, updatePreferenceDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a preference' })
  @ApiParam({ name: 'id', description: 'Preference ID' })
  @ApiResponse({
    status: 200,
    description: 'Preference deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Preference not found' })
  async remove(@Param('id') id: string) {
    return this.preferencesService.remove(id);
  }
}



