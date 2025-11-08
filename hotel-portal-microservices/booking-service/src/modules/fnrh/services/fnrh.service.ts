import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';

@Injectable()
export class FNRHService {
  private readonly logger = new Logger(FNRHService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createFNRHDto: any) {
    try {
      const fnrh = await this.prisma.fNRH.create({
        data: createFNRHDto,
      });
      this.logger.log(`FNRH created: ${fnrh.id}`);
      return fnrh;
    } catch (error) {
      this.logger.error(`Error creating FNRH: ${error.message}`);
      throw error;
    }
  }

  async findAll(filters: any) {
    return this.prisma.fNRH.findMany({
      where: filters,
      include: {
        booking: true,
        guest: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.fNRH.findUnique({
      where: { id },
      include: {
        booking: true,
        guest: true,
      },
    });
  }

  async update(id: string, updateFNRHDto: any) {
    try {
      const fnrh = await this.prisma.fNRH.update({
        where: { id },
        data: updateFNRHDto,
      });
      this.logger.log(`FNRH updated: ${fnrh.id}`);
      return fnrh;
    } catch (error) {
      this.logger.error(`Error updating FNRH: ${error.message}`);
      throw error;
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.fNRH.delete({
        where: { id },
      });
      this.logger.log(`FNRH deleted: ${id}`);
      return { message: 'FNRH deleted successfully' };
    } catch (error) {
      this.logger.error(`Error deleting FNRH: ${error.message}`);
      throw error;
    }
  }
}



