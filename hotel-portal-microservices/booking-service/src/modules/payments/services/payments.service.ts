import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createPaymentDto: any) {
    try {
      const payment = await this.prisma.payment.create({
        data: createPaymentDto,
      });
      this.logger.log(`Payment created: ${payment.id}`);
      return payment;
    } catch (error) {
      this.logger.error(`Error creating payment: ${error.message}`);
      throw error;
    }
  }

  async findAll(filters: any) {
    return this.prisma.payment.findMany({
      where: filters,
      include: {
        booking: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.payment.findUnique({
      where: { id },
      include: {
        booking: true,
      },
    });
  }

  async update(id: string, updatePaymentDto: any) {
    try {
      const payment = await this.prisma.payment.update({
        where: { id },
        data: updatePaymentDto,
      });
      this.logger.log(`Payment updated: ${payment.id}`);
      return payment;
    } catch (error) {
      this.logger.error(`Error updating payment: ${error.message}`);
      throw error;
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.payment.delete({
        where: { id },
      });
      this.logger.log(`Payment deleted: ${id}`);
      return { message: 'Payment deleted successfully' };
    } catch (error) {
      this.logger.error(`Error deleting payment: ${error.message}`);
      throw error;
    }
  }
}



