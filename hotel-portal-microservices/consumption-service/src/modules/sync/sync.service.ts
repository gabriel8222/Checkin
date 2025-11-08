import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateSyncConsumptionDto } from './dto/create-sync-consumption.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class SyncService {
  private readonly logger = new Logger(SyncService.name);

  constructor(private readonly prisma: PrismaService) {}

  async syncConsumption(createSyncConsumptionDto: CreateSyncConsumptionDto) {
    try {
      // Mapear status para enum correto
      const statusMap = {
        'pending': 'PENDING',
        'confirmed': 'CONFIRMED',
        'cancelled': 'CANCELLED'
      };
      const status = statusMap[createSyncConsumptionDto.status || 'pending'] as any;

      // Para teste, vamos criar uma categoria padrão se não existir
      let categoryId = createSyncConsumptionDto.categoryId;
      if (!categoryId) {
        // Verificar se existe uma categoria padrão
        let defaultCategory = await this.prisma.category.findFirst({
          where: { name: 'Bebidas' }
        });
        
        if (!defaultCategory) {
          // Criar categoria padrão
          defaultCategory = await this.prisma.category.create({
            data: {
              name: 'Bebidas',
              displayName: 'Bebidas',
              description: 'Categoria padrão para bebidas',
              isActive: true,
            }
          });
        }
        categoryId = defaultCategory.id;
      }

      // Criar o consumo
      const consumption = await this.prisma.consumption.create({
        data: {
          id: uuidv4(),
          bookingId: createSyncConsumptionDto.bookingId || uuidv4(), // Gerar UUID se não fornecido
          hotelId: '08683a06-0be8-4c04-8fbf-c3d15eee5286', // Hotel padrão
          guestId: createSyncConsumptionDto.guestId,
          itemId: null, // Será preenchido se necessário
          categoryId: categoryId,
          description: createSyncConsumptionDto.description || createSyncConsumptionDto.itemName,
          quantity: createSyncConsumptionDto.quantity,
          unitPrice: createSyncConsumptionDto.unitPrice,
          totalPrice: createSyncConsumptionDto.totalPrice,
          status: status,
          consumedAt: createSyncConsumptionDto.consumedAt ? new Date(createSyncConsumptionDto.consumedAt) : new Date(),
          registeredBy: createSyncConsumptionDto.registeredBy,
          notes: createSyncConsumptionDto.notes,
          metadata: createSyncConsumptionDto.metadata,
        },
        include: {
          category: {
            select: {
              id: true,
              name: true,
            }
          }
        }
      });

      this.logger.log(`Consumo sincronizado criado: ${consumption.id} para hóspede ${createSyncConsumptionDto.guestId}`);

      // Aqui você pode adicionar lógica adicional como:
      // - Enviar notificação para o aplicativo móvel
      // - Atualizar estatísticas em tempo real
      // - Integrar com sistemas de pagamento
      // - Enviar dados para analytics

      return {
        id: consumption.id,
        guestId: consumption.guestId,
        itemName: createSyncConsumptionDto.itemName,
        quantity: consumption.quantity,
        unitPrice: consumption.unitPrice,
        totalPrice: consumption.totalPrice,
        status: consumption.status,
        syncedAt: new Date(),
        createdAt: consumption.createdAt,
        category: consumption.category,
      };
    } catch (error) {
      this.logger.error(`Erro ao sincronizar consumo: ${error.message}`, error.stack);
      throw error;
    }
  }

  async syncBooking(bookingData: any) {
    try {
      this.logger.log(`Sincronizando booking ${bookingData.id} para banco local`);
      
      // Verificar se o booking já existe
      const existingBooking = await this.prisma.booking.findUnique({
        where: { id: bookingData.id },
      });
      
      if (existingBooking) {
        this.logger.log(`Booking ${bookingData.id} já existe, atualizando...`);
        
        // Atualizar booking existente
        const updated = await this.prisma.booking.update({
          where: { id: bookingData.id },
          data: {
            hotelId: bookingData.hotelId,
            roomId: bookingData.roomId,
            guestId: bookingData.guestId,
            checkIn: new Date(bookingData.checkIn),
            checkOut: new Date(bookingData.checkOut),
            adults: bookingData.adults || 1,
            children: bookingData.children || 0,
            status: bookingData.status,
            totalAmount: bookingData.totalAmount || 0,
            currency: bookingData.currency || 'BRL',
            notes: bookingData.notes,
          },
        });
        
        return { ...updated, action: 'updated' };
      }
      
      // Criar novo booking
      this.logger.log(`Criando novo booking ${bookingData.id} no banco local`);
      
      const created = await this.prisma.booking.create({
        data: {
          id: bookingData.id,
          hotelId: bookingData.hotelId,
          roomId: bookingData.roomId,
          guestId: bookingData.guestId,
          checkIn: new Date(bookingData.checkIn),
          checkOut: new Date(bookingData.checkOut),
          adults: bookingData.adults || 1,
          children: bookingData.children || 0,
          status: bookingData.status,
          totalAmount: bookingData.totalAmount || 0,
          currency: bookingData.currency || 'BRL',
          notes: bookingData.notes,
          idempotencyKey: bookingData.idempotencyKey,
        },
      });
      
      this.logger.log(`✅ Booking ${created.id} sincronizado com sucesso`);
      
      return { ...created, action: 'created' };
    } catch (error) {
      this.logger.error(`Erro ao sincronizar booking: ${error.message}`, error.stack);
      throw error;
    }
  }

  async syncBatchConsumptions(consumptions: CreateSyncConsumptionDto[]) {
    const results = [];
    let synced = 0;
    let failed = 0;

    for (const consumptionData of consumptions) {
      try {
        const result = await this.syncConsumption(consumptionData);
        results.push({ id: result.id, status: 'success' });
        synced++;
      } catch (error) {
        results.push({ 
          id: null, 
          status: 'failed', 
          error: error.message 
        });
        failed++;
      }
    }

    this.logger.log(`Sincronização em lote concluída: ${synced} sucessos, ${failed} falhas`);

    return {
      synced,
      failed,
      total: consumptions.length,
      results
    };
  }

  async getSyncStatus(consumptionId: string) {
    try {
      const consumption = await this.prisma.consumption.findUnique({
        where: { id: consumptionId },
        select: {
          id: true,
          status: true,
          createdAt: true,
          updatedAt: true,
        }
      });

      if (!consumption) {
        throw new BadRequestException(`Consumo com ID ${consumptionId} não encontrado`);
      }

      return {
        id: consumption.id,
        status: consumption.status,
        syncedAt: consumption.createdAt, // Usar createdAt como referência
        createdAt: consumption.createdAt,
        updatedAt: consumption.updatedAt,
        isSynced: true, // Se existe, foi sincronizado
      };
    } catch (error) {
      this.logger.error(`Erro ao obter status de sincronização: ${error.message}`, error.stack);
      throw error;
    }
  }
}
