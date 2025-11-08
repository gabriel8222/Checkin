import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { CircuitBreakerService } from '../resilience/circuit-breaker.service';

export interface GuestData {
  id: string;
  name: string;
  document: string;
  email: string;
  phone?: string;
  facialTemplate?: string;
}

export interface HotelData {
  id: string;
  name: string;
  address?: string;
  phone?: string;
}

export interface ReservationData {
  id: string;
  reservationCode: string;
  guestId: string;
  hotelId: string;
  roomNumber?: string;
  checkInDate: string;
  checkOutDate: string;
  status: string;
  guest?: GuestData;
  hotel?: HotelData;
}

export interface ValidationRequest {
  sessionId: string;
  type: 'qr' | 'facial' | 'reservation';
  data: {
    qrCode?: string;
    reservationCode?: string;
    imageData?: string;
    faceId?: string;
    confidenceScore?: number;
  };
  totemId: string;
  operationType: 'CHECKIN' | 'CHECKOUT';
}

export interface ValidationResponse {
  success: boolean;
  message: string;
  data?: {
    guest?: GuestData;
    hotel?: HotelData;
    reservation?: ReservationData;
    roomNumber?: string;
    approved?: boolean;
  };
  errorCode?: string;
}

@Injectable()
export class BackendApiService {
  private readonly logger = new Logger(BackendApiService.name);
  private readonly httpClient: AxiosInstance;
  private readonly apiGatewayUrl: string;
  private readonly isConfigured: boolean;

  constructor(
    private readonly configService: ConfigService,
    private readonly circuitBreaker: CircuitBreakerService,
  ) {
    this.apiGatewayUrl = this.configService.get<string>('apiGateway.url') || '';
    this.isConfigured = !!this.apiGatewayUrl;

    if (!this.isConfigured) {
      this.logger.warn('Backend API Gateway not configured - using mock responses');
    }

    this.httpClient = axios.create({
      baseURL: this.apiGatewayUrl,
      timeout: this.configService.get<number>('apiGateway.timeout', 10000),
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Validation-Service/1.0.0',
        'X-Service': 'validation-service',
      },
    });

    // Add request/response interceptors
    this.httpClient.interceptors.request.use(
      (config) => {
        this.logger.debug(`Backend API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        this.logger.error('Backend API Request Error:', error);
        return Promise.reject(error);
      },
    );

    this.httpClient.interceptors.response.use(
      (response) => {
        this.logger.debug(`Backend API Response: ${response.status} ${response.statusText}`);
        return response;
      },
      (error) => {
        this.logger.error('Backend API Response Error:', error?.response?.data || error.message);
        return Promise.reject(error);
      },
    );
  }

  /**
   * Validates a reservation code with the backend
   */
  async validateReservation(
    reservationCode: string,
    operationType: 'CHECKIN' | 'CHECKOUT',
  ): Promise<ValidationResponse> {
    return await this.circuitBreaker.execute(
      'backend-api-validate-reservation',
      async () => {
        if (!this.isConfigured) {
          return this.getMockValidationResponse(true, 'reservation');
        }

        const response: AxiosResponse<ValidationResponse> = await this.httpClient.post(
          '/api/v1/totem/validate/reservation',
          {
            reservationCode,
            operationType,
          },
        );

        this.logger.log(`Reservation validation result: ${response.data.success}`);
        return response.data;
      },
      {
        timeout: 10000,
        errorThresholdPercentage: 60,
        resetTimeout: 30000,
      },
      // Fallback
      async () => {
        this.logger.warn('Using fallback for reservation validation');
        return this.getMockValidationResponse(true, 'reservation');
      },
    );
  }

  /**
   * Validates a QR code with the backend
   */
  async validateQRCode(
    qrData: string,
    sessionId: string,
    totemId: string,
    operationType: 'CHECKIN' | 'CHECKOUT',
  ): Promise<ValidationResponse> {
    if (!this.isConfigured) {
      return this.getMockValidationResponse(true, 'qr');
    }

    try {
      const response: AxiosResponse<ValidationResponse> = await this.httpClient.post(
        '/api/v1/totem/validate/qr',
        {
          qrData,
          sessionId,
          totemId,
          operationType,
        },
      );

      this.logger.log(`QR code validation result: ${response.data.success}`);
      return response.data;
    } catch (error) {
      this.logger.error('Failed to validate QR code:', error);
      throw new Error(`QR code validation failed: ${error.message}`);
    }
  }

  /**
   * Gets guest data by ID
   */
  async getGuestData(guestId: string): Promise<GuestData | null> {
    if (!this.isConfigured) {
      return this.getMockGuestData(guestId);
    }

    try {
      const response: AxiosResponse<{ data: GuestData }> = await this.httpClient.get(
        `/api/v1/guests/${guestId}`,
      );

      return response.data.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return null;
      }
      
      this.logger.error('Failed to get guest data:', error);
      throw new Error(`Failed to get guest data: ${error.message}`);
    }
  }

  /**
   * Gets hotel data by ID
   */
  async getHotelData(hotelId: string): Promise<HotelData | null> {
    if (!this.isConfigured) {
      return this.getMockHotelData(hotelId);
    }

    try {
      const response: AxiosResponse<{ data: HotelData }> = await this.httpClient.get(
        `/api/v1/hotels/${hotelId}`,
      );

      return response.data.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return null;
      }
      
      this.logger.error('Failed to get hotel data:', error);
      throw new Error(`Failed to get hotel data: ${error.message}`);
    }
  }

  /**
   * Gets reservation data by code
   */
  async getReservationData(reservationCode: string): Promise<ReservationData | null> {
    if (!this.isConfigured) {
      return this.getMockReservationData(reservationCode);
    }

    try {
      const response: AxiosResponse<{ data: ReservationData }> = await this.httpClient.get(
        `/api/v1/reservations/by-code/${reservationCode}`,
      );

      return response.data.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return null;
      }
      
      this.logger.error('Failed to get reservation data:', error);
      throw new Error(`Failed to get reservation data: ${error.message}`);
    }
  }

  /**
   * Health check for backend API connectivity
   */
  async healthCheck(): Promise<{ isHealthy: boolean; message: string; responseTime?: number }> {
    if (!this.isConfigured) {
      return {
        isHealthy: false,
        message: 'Backend API Gateway not configured',
      };
    }

    const startTime = Date.now();

    try {
      const response = await this.httpClient.get('/health', {
        timeout: 5000, // 5 second timeout for health check
      });

      const responseTime = Date.now() - startTime;

      return {
        isHealthy: response.status === 200,
        message: `Backend API is available (${responseTime}ms)`,
        responseTime,
      };
    } catch (error) {
      const responseTime = Date.now() - startTime;
      
      return {
        isHealthy: false,
        message: `Backend API is not available: ${error.message}`,
        responseTime,
      };
    }
  }

  /**
   * Mock validation response for development/testing
   */
  private getMockValidationResponse(
    success: boolean,
    type: 'qr' | 'facial' | 'reservation',
  ): ValidationResponse {
    return {
      success,
      message: `Mock ${type} validation ${success ? 'successful' : 'failed'}`,
      data: success ? {
        guest: this.getMockGuestData('GUEST_123'),
        hotel: this.getMockHotelData('HOTEL_456'),
        reservation: this.getMockReservationData('RES123456'),
        roomNumber: '101',
        approved: true,
      } : undefined,
      errorCode: success ? undefined : 'MOCK_VALIDATION_ERROR',
    };
  }

  /**
   * Mock guest data for development/testing
   */
  private getMockGuestData(guestId: string): GuestData {
    return {
      id: guestId,
      name: 'João Silva',
      document: '12345678901',
      email: 'joao.silva@email.com',
      phone: '+5511999999999',
      facialTemplate: 'MOCK_FACIAL_TEMPLATE_BASE64',
    };
  }

  /**
   * Mock hotel data for development/testing
   */
  private getMockHotelData(hotelId: string): HotelData {
    return {
      id: hotelId,
      name: 'Hotel CheckIn Express',
      address: 'Rua das Flores, 123 - São Paulo, SP',
      phone: '+5511888888888',
    };
  }

  /**
   * Mock reservation data for development/testing
   */
  private getMockReservationData(reservationCode: string): ReservationData {
    return {
      id: 'RESERVATION_789',
      reservationCode,
      guestId: 'GUEST_123',
      hotelId: 'HOTEL_456',
      roomNumber: '101',
      checkInDate: new Date().toISOString(),
      checkOutDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'CONFIRMED',
      guest: this.getMockGuestData('GUEST_123'),
      hotel: this.getMockHotelData('HOTEL_456'),
    };
  }
}
