/**
 * Python Facial Validation Service Integration
 * Serviço para integrar o módulo Python de validação facial
 */
import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import FormData from 'form-data';

export interface FacialValidationResult {
  status: 'match' | 'no_match' | 'error';
  similarity: number;
  message: string;
  threshold: number;
  processing_time_ms: number;
  timestamp: string;
}

export interface FacialValidationRequest {
  referenceImage: string;  // Base64
  capturedImage: string;   // Base64
  guestId?: string;
  bookingId?: string;
}

@Injectable()
export class FacialValidationService {
  private readonly logger = new Logger(FacialValidationService.name);
  private readonly httpClient: AxiosInstance;
  private readonly serviceUrl: string;
  private readonly threshold: number;
  private readonly timeout: number;
  private readonly enabled: boolean;

  constructor(private readonly configService: ConfigService) {
    // URL do serviço Python
    this.serviceUrl = this.configService.get<string>(
      'PYTHON_FACIAL_SERVICE_URL',
      'http://localhost:8000',
    );

    // Threshold de similaridade
    this.threshold = this.configService.get<number>(
      'FACIAL_SIMILARITY_THRESHOLD',
      0.40,
    );

    // Timeout para requisições
    this.timeout = this.configService.get<number>(
      'FACIAL_SERVICE_TIMEOUT',
      30000,
    );

    // Se o serviço está habilitado
    this.enabled = this.configService.get<boolean>(
      'FACIAL_SERVICE_ENABLED',
      true,
    );

    // Configurar cliente HTTP
    this.httpClient = axios.create({
      baseURL: this.serviceUrl,
      timeout: this.timeout,
      headers: {
        'Accept': 'application/json',
      },
    });

    this.logger.log(
      `Facial Validation Service initialized - URL: ${this.serviceUrl}, ` +
      `Threshold: ${this.threshold}, Enabled: ${this.enabled}`
    );
  }

  /**
   * Verifica se o serviço está disponível
   */
  async isHealthy(): Promise<boolean> {
    if (!this.enabled) {
      return false;
    }

    try {
      const response = await this.httpClient.get('/health', { timeout: 5000 });
      return (
        response.data.status === 'healthy' &&
        response.data.model_loaded === true
      );
    } catch (error) {
      this.logger.error(`Health check failed: ${error.message}`);
      return false;
    }
  }

  /**
   * Valida duas imagens faciais
   */
  async validateFaces(
    request: FacialValidationRequest,
  ): Promise<FacialValidationResult> {
    const startTime = Date.now();

    if (!this.enabled) {
      this.logger.warn('Facial validation service is disabled - using mock');
      return this.getMockValidation();
    }

    try {
      this.logger.log(
        `Starting facial validation - Guest: ${request.guestId}, Booking: ${request.bookingId}`
      );

      // Converter base64 para Buffer
      const image1Buffer = this.base64ToBuffer(request.referenceImage);
      const image2Buffer = this.base64ToBuffer(request.capturedImage);

      // Criar FormData
      const formData = new FormData();
      formData.append('image1', image1Buffer, {
        filename: 'reference.jpg',
        contentType: 'image/jpeg',
      });
      formData.append('image2', image2Buffer, {
        filename: 'captured.jpg',
        contentType: 'image/jpeg',
      });

      // Chamar serviço Python
      const response = await this.httpClient.post<FacialValidationResult>(
        '/validate_face',
        formData,
        {
          headers: {
            ...formData.getHeaders(),
          },
        },
      );

      const processingTime = Date.now() - startTime;
      
      this.logger.log(
        `Facial validation completed - Status: ${response.data.status}, ` +
        `Similarity: ${response.data.similarity}, Time: ${processingTime}ms`
      );

      return response.data;

    } catch (error) {
      const processingTime = Date.now() - startTime;
      
      this.logger.error(
        `Facial validation failed after ${processingTime}ms: ${error.message}`,
        error.stack,
      );

      // Se o serviço Python retornar erro estruturado
      if (error.response?.data) {
        return error.response.data;
      }

      // Erro de conexão - fallback para mock em desenvolvimento
      if (this.configService.get('NODE_ENV') === 'development') {
        this.logger.warn('Using mock validation due to service unavailability');
        return this.getMockValidation();
      }

      throw new HttpException(
        `Facial validation service error: ${error.message}`,
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }

  /**
   * Valida apenas se há uma face na imagem
   */
  async detectFace(imageBase64: string): Promise<boolean> {
    try {
      // Usar a mesma imagem duas vezes só para verificar se há face
      const result = await this.validateFaces({
        referenceImage: imageBase64,
        capturedImage: imageBase64,
      });

      // Se conseguiu processar sem erro, há face
      return result.status !== 'error';
    } catch (error) {
      this.logger.error(`Face detection failed: ${error.message}`);
      return false;
    }
  }

  /**
   * Converte base64 para Buffer
   */
  private base64ToBuffer(base64String: string): Buffer {
    // Remover prefixo data:image se existir
    const base64Data = base64String.replace(/^data:image\/\w+;base64,/, '');
    return Buffer.from(base64Data, 'base64');
  }

  /**
   * Validação mockada para desenvolvimento/fallback
   */
  private getMockValidation(): FacialValidationResult {
    return {
      status: 'match',
      similarity: 0.95,
      message: 'Mock validation - service unavailable',
      threshold: this.threshold,
      processing_time_ms: 100,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Obtém métricas do serviço Python
   */
  async getMetrics(): Promise<any> {
    try {
      const response = await this.httpClient.get('/metrics');
      return response.data;
    } catch (error) {
      this.logger.error(`Failed to get metrics: ${error.message}`);
      return null;
    }
  }
}


