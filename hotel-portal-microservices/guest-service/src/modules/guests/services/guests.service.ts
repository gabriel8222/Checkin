import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateGuestDto } from '../dto/create-guest.dto';
import { UpdateGuestDto } from '../dto/update-guest.dto';
import { GuestEntity } from '../entities/guest.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class GuestsService {
  private readonly logger = new Logger(GuestsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createGuestDto: CreateGuestDto) {
    try {
      const guest = await this.prisma.guest.create({
        data: {
          ...createGuestDto,
          idempotencyKey: createGuestDto.idempotencyKey || uuidv4(),
        },
        include: {
          profile: true,
          documents: true,
          preferences: true,
          addresses: true,
          emergencyContacts: true,
          loyaltyProgram: true,
        },
      });

      this.logger.log(`Guest created: ${guest.id}`);
      return new GuestEntity(guest);
    } catch (error) {
      this.logger.error(`Failed to create guest: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findAll(page = 1, limit = 10, search?: string) {
    try {
      const skip = (page - 1) * limit;
      const where = search
        ? {
            OR: [
              { firstName: { contains: search, mode: 'insensitive' as const } },
              { lastName: { contains: search, mode: 'insensitive' as const } },
              { email: { contains: search, mode: 'insensitive' as const } },
              { phone: { contains: search, mode: 'insensitive' as const } },
            ],
          }
        : {};

      const [guests, total] = await Promise.all([
        this.prisma.guest.findMany({
          where,
          skip,
          take: limit,
          include: {
            profile: true,
            documents: true,
            preferences: true,
            addresses: true,
            emergencyContacts: true,
            loyaltyProgram: true,
          },
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.guest.count({ where }),
      ]);

      return {
        data: guests.map((guest: any) => new GuestEntity(guest)),
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      this.logger.error(`Failed to find guests: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findOne(id: string) {
    try {
      const guest = await this.prisma.guest.findUnique({
        where: { id },
        include: {
          profile: true,
          documents: true,
          preferences: true,
          addresses: true,
          emergencyContacts: true,
          loyaltyProgram: true,
          checkIns: true,
          checkOuts: true,
          reviews: true,
          feedback: true,
        },
      });

      if (!guest) {
        throw new NotFoundException(`Guest with ID ${id} not found`);
      }

      return new GuestEntity(guest);
    } catch (error) {
      this.logger.error(`Failed to find guest: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findByEmail(email: string) {
    try {
      const guest = await this.prisma.guest.findUnique({
        where: { email },
        include: {
          profile: true,
          documents: true,
          preferences: true,
          addresses: true,
          emergencyContacts: true,
          loyaltyProgram: true,
        },
      });

      return guest ? new GuestEntity(guest) : null;
    } catch (error) {
      this.logger.error(`Failed to find guest by email: ${error.message}`, error.stack);
      throw error;
    }
  }

  async update(id: string, updateGuestDto: UpdateGuestDto) {
    try {
      const existingGuest = await this.findOne(id);
      
      const guest = await this.prisma.guest.update({
        where: { id },
        data: updateGuestDto,
        include: {
          profile: true,
          documents: true,
          preferences: true,
          addresses: true,
          emergencyContacts: true,
          loyaltyProgram: true,
        },
      });

      this.logger.log(`Guest updated: ${guest.id}`);
      return new GuestEntity(guest);
    } catch (error) {
      this.logger.error(`Failed to update guest: ${error.message}`, error.stack);
      throw error;
    }
  }

  async remove(id: string) {
    try {
      await this.findOne(id);
      
      await this.prisma.guest.delete({
        where: { id },
      });

      this.logger.log(`Guest deleted: ${id}`);
      return { message: 'Guest deleted successfully' };
    } catch (error) {
      this.logger.error(`Failed to delete guest: ${error.message}`, error.stack);
      throw error;
    }
  }

  async verify(id: string) {
    try {
      const guest = await this.prisma.guest.update({
        where: { id },
        data: {
          isVerified: true,
          verifiedAt: new Date(),
        },
        include: {
          profile: true,
          documents: true,
          preferences: true,
          addresses: true,
          emergencyContacts: true,
          loyaltyProgram: true,
        },
      });

      this.logger.log(`Guest verified: ${guest.id}`);
      return new GuestEntity(guest);
    } catch (error) {
      this.logger.error(`Failed to verify guest: ${error.message}`, error.stack);
      throw error;
    }
  }

  async updateLastLogin(id: string) {
    try {
      await this.prisma.guest.update({
        where: { id },
        data: {
          lastLoginAt: new Date(),
        },
      });

      this.logger.log(`Last login updated for guest: ${id}`);
    } catch (error) {
      this.logger.error(`Failed to update last login: ${error.message}`, error.stack);
      throw error;
    }
  }
}
