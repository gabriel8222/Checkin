import { Injectable, Logger } from '@nestjs/common';
import { RedisService } from '../../database/redis.service';

export interface NFCData {
  bookingId: string;
  guestId: string;
  keyCode: string;
  roomNumber: string;
  checkIn: Date;
  checkOut: Date;
  guestName: string;
  hotelName: string;
}

export interface CardPrintData {
  bookingId: string;
  guestId: string;
  keyCode: string;
  roomNumber: string;
  guestName: string;
  hotelName: string;
  qrCode: string;
  nfcData: string;
}

@Injectable()
export class NFCCardService {
  private readonly logger = new Logger(NFCCardService.name);

  constructor(private readonly redis: RedisService) {}

  /**
   * Gera dados NFC para codificação no aplicativo
   */
  async generateNFCData(bookingId: string, keyCode: string, guestData: any, roomData: any, hotelData: any): Promise<NFCData> {
    const nfcData: NFCData = {
      bookingId,
      guestId: guestData.id,
      keyCode,
      roomNumber: roomData.number,
      checkIn: new Date(guestData.checkIn),
      checkOut: new Date(guestData.checkOut),
      guestName: guestData.name,
      hotelName: hotelData.name,
    };

    // Publicar evento para o aplicativo processar
    await this.publishNFCGenerationEvent(nfcData);

    this.logger.log(`NFC data generated for booking ${bookingId} with key code ${keyCode}`);

    return nfcData;
  }

  /**
   * Gera dados para impressão de cartão no totem
   */
  async generateCardPrintData(bookingId: string, keyCode: string, guestData: any, roomData: any, hotelData: any): Promise<CardPrintData> {
    const qrCode = await this.generateQRCode(bookingId, keyCode);
    const nfcData = await this.encodeNFCData(bookingId, keyCode);

    const cardData: CardPrintData = {
      bookingId,
      guestId: guestData.id,
      keyCode,
      roomNumber: roomData.number,
      guestName: guestData.name,
      hotelName: hotelData.name,
      qrCode,
      nfcData,
    };

    // Publicar evento para o totem processar
    await this.publishCardPrintEvent(cardData);

    this.logger.log(`Card print data generated for booking ${bookingId} with key code ${keyCode}`);

    return cardData;
  }

  /**
   * Valida código NFC do aplicativo
   */
  async validateNFCCode(nfcCode: string): Promise<{ valid: boolean; bookingId?: string; keyCode?: string }> {
    try {
      // Decodificar dados NFC
      const nfcData = JSON.parse(Buffer.from(nfcCode, 'base64').toString());
      
      // Validar estrutura dos dados
      if (!nfcData.bookingId || !nfcData.keyCode || !nfcData.guestId) {
        return { valid: false };
      }

      // Verificar se a reserva ainda está ativa
      const booking = await this.getBookingFromCache(nfcData.bookingId);
      if (!booking || booking.status !== 'checked-in') {
        return { valid: false };
      }

      // Verificar se o código da chave corresponde
      if (booking.keyCode !== nfcData.keyCode) {
        return { valid: false };
      }

      this.logger.log(`NFC code validated for booking ${nfcData.bookingId}`);

      return {
        valid: true,
        bookingId: nfcData.bookingId,
        keyCode: nfcData.keyCode,
      };
    } catch (error) {
      this.logger.error(`NFC validation error: ${error.message}`);
      return { valid: false };
    }
  }

  /**
   * Processa abertura de porta via NFC
   */
  async processDoorAccess(nfcCode: string, roomNumber: string): Promise<{ success: boolean; message: string }> {
    const validation = await this.validateNFCCode(nfcCode);
    
    if (!validation.valid) {
      return {
        success: false,
        message: 'Código NFC inválido ou expirado',
      };
    }

    // Simular abertura de porta
    const doorAccess = await this.simulateDoorAccess(roomNumber, validation.keyCode!);
    
    if (doorAccess.success) {
      // Registrar acesso no log
      await this.logDoorAccess(validation.bookingId!, roomNumber, validation.keyCode!);
      
      this.logger.log(`Door access granted for room ${roomNumber} with key ${validation.keyCode}`);
      
      return {
        success: true,
        message: 'Acesso liberado',
      };
    }

    return {
      success: false,
      message: 'Falha na abertura da porta',
    };
  }

  private async generateQRCode(bookingId: string, keyCode: string): Promise<string> {
    // Simular geração de QR Code
    const qrData = {
      bookingId,
      keyCode,
      timestamp: new Date().toISOString(),
    };
    
    return Buffer.from(JSON.stringify(qrData)).toString('base64');
  }

  private async encodeNFCData(bookingId: string, keyCode: string): Promise<string> {
    const nfcData = {
      bookingId,
      keyCode,
      timestamp: new Date().toISOString(),
    };
    
    return Buffer.from(JSON.stringify(nfcData)).toString('base64');
  }

  private async publishNFCGenerationEvent(nfcData: NFCData): Promise<void> {
    try {
      const event = {
        type: 'nfc.generated',
        timestamp: new Date().toISOString(),
        data: nfcData,
      };

      await this.redis.publish('app-integration', JSON.stringify(event));
      this.logger.log(`NFC generation event published for booking ${nfcData.bookingId}`);
    } catch (error) {
      this.logger.error(`Failed to publish NFC generation event: ${error.message}`);
    }
  }

  private async publishCardPrintEvent(cardData: CardPrintData): Promise<void> {
    try {
      const event = {
        type: 'card.print',
        timestamp: new Date().toISOString(),
        data: cardData,
      };

      await this.redis.publish('totem-integration', JSON.stringify(event));
      this.logger.log(`Card print event published for booking ${cardData.bookingId}`);
    } catch (error) {
      this.logger.error(`Failed to publish card print event: ${error.message}`);
    }
  }

  private async getBookingFromCache(bookingId: string): Promise<any> {
    try {
      const cached = await this.redis.get(`booking:${bookingId}`);
      return cached ? JSON.parse(cached) : null;
    } catch (error) {
      this.logger.error(`Failed to get booking from cache: ${error.message}`);
      return null;
    }
  }

  private async simulateDoorAccess(roomNumber: string, keyCode: string): Promise<{ success: boolean }> {
    // Simular delay de processamento
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Simular 95% de taxa de sucesso
    return { success: Math.random() > 0.05 };
  }

  private async logDoorAccess(bookingId: string, roomNumber: string, keyCode: string): Promise<void> {
    try {
      const logEntry = {
        bookingId,
        roomNumber,
        keyCode,
        timestamp: new Date().toISOString(),
        type: 'door_access',
      };

      await this.redis.publish('access-logs', JSON.stringify(logEntry));
      this.logger.log(`Door access logged for booking ${bookingId}, room ${roomNumber}`);
    } catch (error) {
      this.logger.error(`Failed to log door access: ${error.message}`);
    }
  }
}
