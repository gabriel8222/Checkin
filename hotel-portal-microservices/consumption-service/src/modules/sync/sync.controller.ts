import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { SyncService } from './sync.service';
import { CreateSyncConsumptionDto } from './dto/create-sync-consumption.dto';

@ApiTags('sync')
@Controller('sync')
export class SyncController {
  private readonly logger = new Logger(SyncController.name);

  constructor(private readonly syncService: SyncService) {}

  @Post('consumption')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Sincronizar consumo com aplicativo de check-in',
    description: 'Endpoint para registrar consumos que serão sincronizados com o aplicativo móvel de check-in'
  })
  @ApiBody({ type: CreateSyncConsumptionDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Consumo sincronizado com sucesso',
    schema: {
      example: {
        success: true,
        message: 'Consumo sincronizado com sucesso',
        data: {
          id: 'uuid-do-consumo',
          guestId: 'uuid-do-hospede',
          itemName: 'Coca-Cola 350ml',
          quantity: 2,
          unitPrice: 4.50,
          totalPrice: 9.00,
          status: 'pending',
          syncedAt: '2025-01-15T14:30:00Z',
          createdAt: '2025-01-15T14:30:00Z'
        }
      }
    }
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Dados inválidos fornecidos',
    schema: {
      example: {
        success: false,
        message: 'Dados inválidos',
        errors: ['guestId é obrigatório', 'itemName é obrigatório']
      }
    }
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Token de autenticação inválido ou ausente'
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Erro interno do servidor',
    schema: {
      example: {
        success: false,
        message: 'Erro interno do servidor',
        error: 'Detalhes do erro'
      }
    }
  })
  async syncConsumption(@Body() createSyncConsumptionDto: CreateSyncConsumptionDto) {
    this.logger.log(`Sincronizando consumo para hóspede: ${createSyncConsumptionDto.guestId}`);
    
    try {
      const result = await this.syncService.syncConsumption(createSyncConsumptionDto);
      
      this.logger.log(`Consumo sincronizado com sucesso: ${result.id}`);
      
      return {
        success: true,
        message: 'Consumo sincronizado com sucesso',
        data: result
      };
    } catch (error) {
      this.logger.error(`Erro ao sincronizar consumo: ${error.message}`, error.stack);
      
      return {
        success: false,
        message: 'Erro ao sincronizar consumo',
        error: error.message
      };
    }
  }

  @Post('booking')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Sincronizar booking para consumption-service',
    description: 'Sincroniza um booking do booking-service para o banco do consumption-service'
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Booking sincronizado com sucesso',
  })
  async syncBooking(@Body() bookingData: any) {
    this.logger.log(`Sincronizando booking: ${bookingData.id}`);
    
    try {
      const result = await this.syncService.syncBooking(bookingData);
      
      return {
        success: true,
        message: 'Booking sincronizado com sucesso',
        data: result
      };
    } catch (error) {
      this.logger.error(`Erro ao sincronizar booking: ${error.message}`, error.stack);
      
      return {
        success: false,
        message: 'Erro ao sincronizar booking',
        error: error.message
      };
    }
  }

  @Post('consumption/batch')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Sincronizar múltiplos consumos',
    description: 'Endpoint para sincronizar vários consumos de uma vez'
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        consumptions: {
          type: 'array',
          items: { $ref: '#/components/schemas/CreateSyncConsumptionDto' }
        }
      },
      required: ['consumptions']
    }
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Consumos sincronizados com sucesso',
    schema: {
      example: {
        success: true,
        message: '3 consumos sincronizados com sucesso',
        data: {
          synced: 3,
          failed: 0,
          results: [
            { id: 'uuid-1', status: 'success' },
            { id: 'uuid-2', status: 'success' },
            { id: 'uuid-3', status: 'success' }
          ]
        }
      }
    }
  })
  async syncBatchConsumptions(@Body() body: { consumptions: CreateSyncConsumptionDto[] }) {
    this.logger.log(`Sincronizando ${body.consumptions.length} consumos em lote`);
    
    try {
      const result = await this.syncService.syncBatchConsumptions(body.consumptions);
      
      this.logger.log(`Sincronização em lote concluída: ${result.synced} sucessos, ${result.failed} falhas`);
      
      return {
        success: true,
        message: `${result.synced} consumos sincronizados com sucesso`,
        data: result
      };
    } catch (error) {
      this.logger.error(`Erro na sincronização em lote: ${error.message}`, error.stack);
      
      return {
        success: false,
        message: 'Erro na sincronização em lote',
        error: error.message
      };
    }
  }
}
