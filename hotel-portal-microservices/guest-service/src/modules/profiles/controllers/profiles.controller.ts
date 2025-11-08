import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  ClassSerializerInterceptor,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { ProfilesService } from '../services/profiles.service';
import { CreateProfileDto } from '../dto/create-profile.dto';
import { UpdateProfileDto } from '../dto/update-profile.dto';
import { GuestProfileEntity } from '../entities/guest-profile.entity';

@ApiTags('profiles')
@Controller('profiles')
@UseInterceptors(ClassSerializerInterceptor)
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new guest profile' })
  @ApiResponse({ status: 201, description: 'Profile created successfully', type: GuestProfileEntity })
  async create(@Body() createProfileDto: CreateProfileDto): Promise<GuestProfileEntity> {
    return this.profilesService.create(createProfileDto);
  }

  @Get('guest/:guestId')
  @ApiOperation({ summary: 'Get profile by guest ID' })
  @ApiParam({ name: 'guestId', description: 'Guest ID' })
  @ApiResponse({ status: 200, description: 'Profile retrieved successfully', type: GuestProfileEntity })
  async findByGuestId(@Param('guestId') guestId: string): Promise<GuestProfileEntity> {
    return this.profilesService.findByGuestId(guestId);
  }

  @Patch('guest/:guestId')
  @ApiOperation({ summary: 'Update guest profile' })
  @ApiParam({ name: 'guestId', description: 'Guest ID' })
  @ApiResponse({ status: 200, description: 'Profile updated successfully', type: GuestProfileEntity })
  async update(
    @Param('guestId') guestId: string,
    @Body() updateProfileDto: UpdateProfileDto,
  ): Promise<GuestProfileEntity> {
    return this.profilesService.update(guestId, updateProfileDto);
  }

  @Delete('guest/:guestId')
  @ApiOperation({ summary: 'Delete guest profile' })
  @ApiParam({ name: 'guestId', description: 'Guest ID' })
  @ApiResponse({ status: 200, description: 'Profile deleted successfully' })
  async remove(@Param('guestId') guestId: string) {
    return this.profilesService.remove(guestId);
  }
}



