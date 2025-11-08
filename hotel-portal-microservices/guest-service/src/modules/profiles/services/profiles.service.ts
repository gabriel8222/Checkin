import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateProfileDto } from '../dto/create-profile.dto';
import { UpdateProfileDto } from '../dto/update-profile.dto';
import { GuestProfileEntity } from '../entities/guest-profile.entity';

@Injectable()
export class ProfilesService {
  private readonly logger = new Logger(ProfilesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createProfileDto: CreateProfileDto) {
    try {
      const profile = await this.prisma.guestProfile.create({
        data: createProfileDto,
        include: {
          guest: true,
        },
      });

      this.logger.log(`Profile created: ${profile.id}`);
      return new GuestProfileEntity(profile);
    } catch (error) {
      this.logger.error(`Failed to create profile: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findByGuestId(guestId: string) {
    try {
      const profile = await this.prisma.guestProfile.findUnique({
        where: { guestId },
        include: {
          guest: true,
        },
      });

      if (!profile) {
        throw new NotFoundException(`Profile for guest ${guestId} not found`);
      }

      return new GuestProfileEntity(profile);
    } catch (error) {
      this.logger.error(`Failed to find profile: ${error.message}`, error.stack);
      throw error;
    }
  }

  async update(guestId: string, updateProfileDto: UpdateProfileDto) {
    try {
      const profile = await this.prisma.guestProfile.update({
        where: { guestId },
        data: updateProfileDto,
        include: {
          guest: true,
        },
      });

      this.logger.log(`Profile updated: ${profile.id}`);
      return new GuestProfileEntity(profile);
    } catch (error) {
      this.logger.error(`Failed to update profile: ${error.message}`, error.stack);
      throw error;
    }
  }

  async remove(guestId: string) {
    try {
      await this.prisma.guestProfile.delete({
        where: { guestId },
      });

      this.logger.log(`Profile deleted for guest: ${guestId}`);
      return { message: 'Profile deleted successfully' };
    } catch (error) {
      this.logger.error(`Failed to delete profile: ${error.message}`, error.stack);
      throw error;
    }
  }
}
