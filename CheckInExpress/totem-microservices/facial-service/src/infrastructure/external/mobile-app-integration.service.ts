// Serviço para integração com banco de dados do Mobile App
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

/**
 * Interface para dados do hóspede do Mobile App
 */
export interface GuestFacialData {
  guestId: string;
  name: string;
  email: string;
  facialTemplate?: string; // Template facial salvo do Mobile App
  faceId?: string; // Azure Face ID
  createdAt: string;
  updatedAt: string;
}

/**
 * Interface para reserva
 */
export interface ReservationData {
  reservationId: string;
  reservationCode: string;
  guestId: string;
  hotelId: string;
  roomNumber: string;
  checkInDate: string;
  checkOutDate: string;
  status: string;
}

/**
 * Serviço para integração com Mobile App
 * Busca templates faciais salvos pelos hóspedes no aplicativo mobile
 */
@Injectable()
export class MobileAppIntegrationService {
  private readonly logger = new Logger(MobileAppIntegrationService.name);
  private readonly httpClient: AxiosInstance;
  private readonly apiUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.apiUrl = this.configService.get<string>('mobileApp.apiUrl', 'http://localhost:3000/api');

    this.httpClient = axios.create({
      baseURL: this.apiUrl,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.logger.log(`Mobile App Integration configured: ${this.apiUrl}`);
  }

  /**
   * Busca template facial do hóspede por ID da reserva
   */
  async getFacialTemplateByReservationCode(
    reservationCode: string,
    hotelId: string,
  ): Promise<GuestFacialData | null> {
    try {
      this.logger.log(`Buscando template facial para reserva: ${reservationCode}, hotel: ${hotelId}`);

      // TODO: Implementar chamada real à API do Mobile App
      // const response = await this.httpClient.get(`/guests/facial-template`, {
      //   params: { reservationCode, hotelId }
      // });
      // return response.data;

      // MOCK DATA - Simula busca no banco do Mobile App
      this.logger.warn('Usando dados mockados do Mobile App (desenvolvimento)');
      return this.getMockGuestFacialData(reservationCode, hotelId);
    } catch (error) {
      this.logger.error(`Erro ao buscar template facial: ${error.message}`);
      
      // Em caso de erro, retorna mock para desenvolvimento
      return this.getMockGuestFacialData(reservationCode, hotelId);
    }
  }

  /**
   * Busca template facial do hóspede por Guest ID
   */
  async getFacialTemplateByGuestId(
    guestId: string,
    hotelId: string,
  ): Promise<GuestFacialData | null> {
    try {
      this.logger.log(`Buscando template facial para hóspede: ${guestId}, hotel: ${hotelId}`);

      // TODO: Implementar chamada real à API do Mobile App
      // const response = await this.httpClient.get(`/guests/${guestId}/facial-template`, {
      //   params: { hotelId }
      // });
      // return response.data;

      // MOCK DATA
      this.logger.warn('Usando dados mockados do Mobile App (desenvolvimento)');
      return this.getMockGuestFacialData(guestId, hotelId);
    } catch (error) {
      this.logger.error(`Erro ao buscar template facial: ${error.message}`);
      return null;
    }
  }

  /**
   * Busca dados da reserva
   */
  async getReservationData(
    reservationCode: string,
    hotelId: string,
  ): Promise<ReservationData | null> {
    try {
      this.logger.log(`Buscando dados da reserva: ${reservationCode}, hotel: ${hotelId}`);

      // TODO: Implementar chamada real à API do Mobile App
      // const response = await this.httpClient.get(`/reservations/${reservationCode}`, {
      //   params: { hotelId }
      // });
      // return response.data;

      // MOCK DATA
      this.logger.warn('Usando dados mockados de reserva (desenvolvimento)');
      return this.getMockReservationData(reservationCode, hotelId);
    } catch (error) {
      this.logger.error(`Erro ao buscar dados da reserva: ${error.message}`);
      return null;
    }
  }

  /**
   * Valida se o hóspede tem template facial cadastrado
   */
  async hasFacialTemplate(guestId: string, hotelId: string): Promise<boolean> {
    try {
      const guestData = await this.getFacialTemplateByGuestId(guestId, hotelId);
      return !!(guestData?.facialTemplate || guestData?.faceId);
    } catch (error) {
      this.logger.error(`Erro ao verificar template facial: ${error.message}`);
      return false;
    }
  }

  /**
   * Dados mockados de hóspede (para desenvolvimento)
   * TODO: Remover quando integração real estiver disponível
   */
  private getMockGuestFacialData(identifier: string, hotelId: string): GuestFacialData {
    return {
      guestId: `GUEST_${identifier}_${hotelId}`,
      name: 'João Silva',
      email: 'joao.silva@email.com',
      facialTemplate: this.getMockFacialTemplate(),
      faceId: `AZURE_FACE_${Date.now()}_MOCK`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  /**
   * Template facial mockado
   * TODO: Remover quando integração real estiver disponível
   */
  private getMockFacialTemplate(): string {
    // Simula um template facial (na realidade seria embedding do Azure)
    const mockTemplate = {
      faceId: `AZURE_FACE_${Date.now()}`,
      landmarks: {
        leftEye: { x: 0.3, y: 0.4 },
        rightEye: { x: 0.7, y: 0.4 },
        nose: { x: 0.5, y: 0.5 },
        mouth: { x: 0.5, y: 0.7 },
      },
      features: Array.from({ length: 128 }, () => Math.random()), // Face embedding
      timestamp: new Date().toISOString(),
    };

    return Buffer.from(JSON.stringify(mockTemplate)).toString('base64');
  }

  /**
   * Dados mockados de reserva
   * TODO: Remover quando integração real estiver disponível
   */
  private getMockReservationData(reservationCode: string, hotelId: string): ReservationData {
    return {
      reservationId: `RES_${Date.now()}`,
      reservationCode,
      guestId: `GUEST_${reservationCode}_${hotelId}`,
      hotelId,
      roomNumber: '101',
      checkInDate: new Date().toISOString(),
      checkOutDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'CONFIRMED',
    };
  }
}

