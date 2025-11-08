import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import { CreateGuestDto } from '../dto/create-guest.dto';
import { UpdateGuestDto } from '../dto/update-guest.dto';

@Injectable()
export class GuestsService {
  private readonly logger = new Logger(GuestsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createGuestDto: CreateGuestDto) {
    try {
      const guest = await this.prisma.guest.create({
        data: {
          name: createGuestDto.name,
          email: createGuestDto.email,
          phone: createGuestDto.phone,
          document: createGuestDto.document,
          birthDate: createGuestDto.birthDate,
          nationality: createGuestDto.nationality,
          address: createGuestDto.address,
          city: createGuestDto.city,
          state: createGuestDto.state,
          zipCode: createGuestDto.zipCode,
          isActive: createGuestDto.isActive ?? true,
        },
      });

      this.logger.log(`Guest created: ${guest.id}`);
      return guest;
    } catch (error) {
      this.logger.error(`Error creating guest: ${error.message}`);
      throw error;
    }
  }

  async findAll(filters?: {
    name?: string;
    email?: string;
    document?: string;
    isActive?: boolean;
    limit?: number;
    offset?: number;
  }) {
    const where: any = {};

    if (filters?.name) {
      where.name = {
        contains: filters.name,
        mode: 'insensitive',
      };
    }
    if (filters?.email) {
      where.email = {
        contains: filters.email,
        mode: 'insensitive',
      };
    }
    if (filters?.document) {
      where.document = filters.document;
    }
    if (filters?.isActive !== undefined) {
      where.isActive = filters.isActive;
    }

    const guests = await this.prisma.guest.findMany({
      where,
      include: {
        bookings: {
          select: {
            id: true,
            checkIn: true,
            checkOut: true,
            status: true,
            totalAmount: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
          take: 5,
        },
        _count: {
          select: {
            bookings: true,
            consumptions: true,
            fnrhs: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: filters?.limit || 50,
      skip: filters?.offset || 0,
    });

    return guests;
  }

  async findById(id: string) {
    return this.prisma.guest.findUnique({
      where: { id },
      include: {
        bookings: {
          include: {
            hotel: {
              select: {
                id: true,
                name: true,
              },
            },
            room: {
              select: {
                id: true,
                number: true,
                type: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
        consumptions: {
          include: {
            booking: {
              select: {
                id: true,
                checkIn: true,
                checkOut: true,
              },
            },
          },
          orderBy: {
            consumedAt: 'desc',
          },
          take: 10,
        },
        fnrhs: {
          orderBy: {
            createdAt: 'desc',
          },
          take: 5,
        },
      },
    });
  }

  async findByDocument(document: string) {
    return this.prisma.guest.findUnique({
      where: { document },
    });
  }

  async findByEmail(email: string) {
    return this.prisma.guest.findFirst({
      where: { email },
    });
  }

  async update(id: string, updateGuestDto: UpdateGuestDto) {
    try {
      const guest = await this.prisma.guest.update({
        where: { id },
        data: {
          name: updateGuestDto.name,
          email: updateGuestDto.email,
          phone: updateGuestDto.phone,
          document: updateGuestDto.document,
          birthDate: updateGuestDto.birthDate,
          nationality: updateGuestDto.nationality,
          address: updateGuestDto.address,
          city: updateGuestDto.city,
          state: updateGuestDto.state,
          zipCode: updateGuestDto.zipCode,
          isActive: updateGuestDto.isActive,
        },
      });

      this.logger.log(`Guest updated: ${guest.id}`);
      return guest;
    } catch (error) {
      this.logger.error(`Error updating guest: ${error.message}`);
      throw error;
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.guest.delete({
        where: { id },
      });

      this.logger.log(`Guest deleted: ${id}`);
      return { message: 'Guest deleted successfully' };
    } catch (error) {
      this.logger.error(`Error deleting guest: ${error.message}`);
      throw error;
    }
  }

  async activate(id: string) {
    return this.prisma.guest.update({
      where: { id },
      data: { isActive: true },
    });
  }

  async deactivate(id: string) {
    return this.prisma.guest.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async getGuestStats() {
    const [total, active, inactive] = await Promise.all([
      this.prisma.guest.count(),
      this.prisma.guest.count({ where: { isActive: true } }),
      this.prisma.guest.count({ where: { isActive: false } }),
    ]);

    const withBookings = await this.prisma.guest.count({
      where: {
        bookings: {
          some: {},
        },
      },
    });

    const recentGuests = await this.prisma.guest.count({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
        },
      },
    });

    return {
      total,
      active,
      inactive,
      withBookings,
      recentGuests,
    };
  }

  async searchGuests(query: string, limit: number = 20) {
    return this.prisma.guest.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { email: { contains: query, mode: 'insensitive' } },
          { phone: { contains: query, mode: 'insensitive' } },
          { document: { contains: query, mode: 'insensitive' } },
        ],
      },
      include: {
        _count: {
          select: {
            bookings: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
    });
  }

  async getGuestBookings(guestId: string, limit?: number, offset?: number) {
    return this.prisma.booking.findMany({
      where: { guestId },
      include: {
        hotel: {
          select: {
            id: true,
            name: true,
            address: true,
          },
        },
        room: {
          select: {
            id: true,
            number: true,
            type: true,
            price: true,
          },
        },
        _count: {
          select: {
            consumptions: true,
            payments: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit || 20,
      skip: offset || 0,
    });
  }

  async getGuestConsumptions(guestId: string, limit?: number, offset?: number) {
    return this.prisma.consumption.findMany({
      where: { guestId },
      include: {
        booking: {
          select: {
            id: true,
            checkIn: true,
            checkOut: true,
            hotel: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        consumedAt: 'desc',
      },
      take: limit || 20,
      skip: offset || 0,
    });
  }
}



