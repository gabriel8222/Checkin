import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import { EventsService } from '../../../events/events.service';

@Injectable()
export class ConsumptionsService {
  private readonly logger = new Logger(ConsumptionsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly eventsService: EventsService,
  ) {}

  async create(createConsumptionDto: any) {
    try {
      const consumption = await this.prisma.consumption.create({
        data: createConsumptionDto,
        include: {
          booking: {
            include: {
              guest: true,
              hotel: true,
            },
          },
          guest: true,
          hotel: true,
        },
      });
      
      this.logger.log(`Consumption created: ${consumption.id}`);
      
      // Publicar evento de consumo
      await this.eventsService.publishConsumptionRecorded(consumption);
      
      // Criar notificação para o hóspede
      await this.createConsumptionNotification(consumption);
      
      return consumption;
    } catch (error) {
      this.logger.error(`Error creating consumption: ${error.message}`);
      throw error;
    }
  }

  private async createConsumptionNotification(consumption: any): Promise<void> {
    try {
      await this.prisma.notification.create({
        data: {
          bookingId: consumption.bookingId,
          guestId: consumption.guestId,
          type: 'consumption_added',
          title: 'Consumo Adicionado',
          message: `Novo consumo: ${consumption.description} - R$ ${consumption.totalPrice.toFixed(2)}`,
          data: {
            consumptionId: consumption.id,
            description: consumption.description,
            totalPrice: consumption.totalPrice,
            category: consumption.category,
          },
          sent: false,
        },
      });

      this.logger.log(`Consumption notification created for guest ${consumption.guestId}`);
    } catch (error) {
      this.logger.error(`Failed to create consumption notification: ${error.message}`);
    }
  }

  async findAll(filters: any) {
    return this.prisma.consumption.findMany({
      where: filters,
      include: {
        booking: true,
        hotel: true,
        guest: true,
      },
      orderBy: {
        consumedAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.consumption.findUnique({
      where: { id },
      include: {
        booking: true,
        hotel: true,
        guest: true,
      },
    });
  }

  async update(id: string, updateConsumptionDto: any) {
    try {
      const consumption = await this.prisma.consumption.update({
        where: { id },
        data: updateConsumptionDto,
      });
      this.logger.log(`Consumption updated: ${consumption.id}`);
      return consumption;
    } catch (error) {
      this.logger.error(`Error updating consumption: ${error.message}`);
      throw error;
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.consumption.delete({
        where: { id },
      });
      this.logger.log(`Consumption deleted: ${id}`);
      return { message: 'Consumption deleted successfully' };
    } catch (error) {
      this.logger.error(`Error deleting consumption: ${error.message}`);
      throw error;
    }
  }
}



