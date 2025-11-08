import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreatePreferenceDto } from '../dto/create-preference.dto';
import { UpdatePreferenceDto } from '../dto/update-preference.dto';
import { GuestPreferenceEntity } from '../entities/guest-preference.entity';
import { PreferenceCategory } from '@prisma/client';

@Injectable()
export class PreferencesService {
  private readonly logger = new Logger(PreferencesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createPreferenceDto: CreatePreferenceDto) {
    try {
      const preference = await this.prisma.guestPreference.create({
        data: createPreferenceDto,
        include: {
          guest: true,
        },
      });

      this.logger.log(`Preference created: ${preference.id}`);
      return new GuestPreferenceEntity(preference);
    } catch (error) {
      this.logger.error(`Failed to create preference: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findByGuestId(guestId: string) {
    try {
      const preferences = await this.prisma.guestPreference.findMany({
        where: { guestId },
        include: {
          guest: true,
        },
        orderBy: [{ category: 'asc' }, { key: 'asc' }],
      });

      return preferences.map((preference: any) => new GuestPreferenceEntity(preference));
    } catch (error) {
      this.logger.error(`Failed to find preferences: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findByCategory(guestId: string, category: PreferenceCategory) {
    try {
      const preferences = await this.prisma.guestPreference.findMany({
        where: { 
          guestId,
          category,
        },
        include: {
          guest: true,
        },
        orderBy: { key: 'asc' },
      });

      return preferences.map((preference: any) => new GuestPreferenceEntity(preference));
    } catch (error) {
      this.logger.error(`Failed to find preferences by category: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findByKey(guestId: string, category: PreferenceCategory, key: string) {
    try {
      const preference = await this.prisma.guestPreference.findUnique({
        where: {
          guestId_category_key: {
            guestId,
            category,
            key,
          },
        },
        include: {
          guest: true,
        },
      });

      return preference ? new GuestPreferenceEntity(preference) : null;
    } catch (error) {
      this.logger.error(`Failed to find preference by key: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findOne(id: string) {
    try {
      const preference = await this.prisma.guestPreference.findUnique({
        where: { id },
        include: {
          guest: true,
        },
      });

      if (!preference) {
        throw new NotFoundException(`Preference with ID ${id} not found`);
      }

      return new GuestPreferenceEntity(preference);
    } catch (error) {
      this.logger.error(`Failed to find preference: ${error.message}`, error.stack);
      throw error;
    }
  }

  async update(id: string, updatePreferenceDto: UpdatePreferenceDto) {
    try {
      const preference = await this.prisma.guestPreference.update({
        where: { id },
        data: updatePreferenceDto,
        include: {
          guest: true,
        },
      });

      this.logger.log(`Preference updated: ${preference.id}`);
      return new GuestPreferenceEntity(preference);
    } catch (error) {
      this.logger.error(`Failed to update preference: ${error.message}`, error.stack);
      throw error;
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.guestPreference.delete({
        where: { id },
      });

      this.logger.log(`Preference deleted: ${id}`);
      return { message: 'Preference deleted successfully' };
    } catch (error) {
      this.logger.error(`Failed to delete preference: ${error.message}`, error.stack);
      throw error;
    }
  }

  async upsert(createPreferenceDto: CreatePreferenceDto) {
    try {
      const preference = await this.prisma.guestPreference.upsert({
        where: {
          guestId_category_key: {
            guestId: createPreferenceDto.guestId,
            category: createPreferenceDto.category,
            key: createPreferenceDto.key,
          },
        },
        update: {
          value: createPreferenceDto.value,
          isActive: createPreferenceDto.isActive,
          metadata: createPreferenceDto.metadata,
        },
        create: createPreferenceDto,
        include: {
          guest: true,
        },
      });

      this.logger.log(`Preference upserted: ${preference.id}`);
      return new GuestPreferenceEntity(preference);
    } catch (error) {
      this.logger.error(`Failed to upsert preference: ${error.message}`, error.stack);
      throw error;
    }
  }

  async getPreferencesByCategory(guestId: string) {
    try {
      const preferences = await this.prisma.guestPreference.findMany({
        where: { 
          guestId,
          isActive: true,
        },
        include: {
          guest: true,
        },
        orderBy: [{ category: 'asc' }, { key: 'asc' }],
      });

      // Group preferences by category
      const groupedPreferences = preferences.reduce((acc: any, preference: any) => {
        const category = preference.category;
        if (!acc[category]) {
          acc[category] = [];
        }
        acc[category].push(new GuestPreferenceEntity(preference));
        return acc;
      }, {} as Record<PreferenceCategory, GuestPreferenceEntity[]>);

      return groupedPreferences;
    } catch (error) {
      this.logger.error(`Failed to get preferences by category: ${error.message}`, error.stack);
      throw error;
    }
  }

  async bulkUpdate(guestId: string, preferences: Array<{
    category: PreferenceCategory;
    key: string;
    value: string;
    isActive?: boolean;
  }>) {
    try {
      const results = [];
      
      for (const pref of preferences) {
        const result = await this.upsert({
          guestId,
          category: pref.category,
          key: pref.key,
          value: pref.value,
          isActive: pref.isActive ?? true,
        });
        results.push(result);
      }

      this.logger.log(`Bulk updated ${results.length} preferences for guest: ${guestId}`);
      return results;
    } catch (error) {
      this.logger.error(`Failed to bulk update preferences: ${error.message}`, error.stack);
      throw error;
    }
  }
}
