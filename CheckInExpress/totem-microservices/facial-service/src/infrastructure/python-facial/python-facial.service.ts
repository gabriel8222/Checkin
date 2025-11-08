/**
 * Python Facial Validation Service Integration
 * Integra com o microserviço Python FastAPI de validação facial
 */
import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import * as FormData from 'form-data';
import { FacialComparisonResult } from '../../domain/interfaces/facial-comparison-result.interface';

interface PythonFacialResponse {
  status: 'match' | 'no_match' | 'error';
  similarity: number;
  message: string;
  threshold: number;
  processing_time_ms: number;
  timestamp: string;
}

@Injectable()
export class PythonFacialService {
  private readonly logger = new Logger(PythonFacialService.name);
  private readonly httpClient: AxiosInstance;
  private readonly serviceUrl: string;
  private readonly threshold: number;
  private readonly timeout: number;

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

    // Configurar cliente HTTP
    this.httpClient = axios.create({
      baseURL: this.serviceUrl,
      timeout: this.timeout,
      headers: {
        'Accept': 'application/json',
      },
    });

    this.logger.log(`Python Facial Service initialized: ${this.serviceUrl}`);
  }

  /**
   * Verifica se o serviço está disponível
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.httpClient.get('/health');
      return response.data.status === 'healthy' && response.data.model_loaded === true;
    } catch (error) {
      this.logger.error(`Health check failed: ${error.message}`);
      return false;
    }
  }

  /**
   * Valida duas imagens faciais
   * @param image1Base64 - Imagem de referência (do cadastro) em base64
   * @param image2Base64 - Imagem capturada (do totem) em base64
   * @returns Resultado da comparação facial
   */
  async validateFaces(
    image1Base64: string,
    image2Base64: string,
  ): Promise<FacialComparisonResult> {
    const startTime = Date.now();

    try {
      this.logger.log('Starting facial validation with Python service');

      // Converter base64 para Buffer
      const image1Buffer = this.base64ToBuffer(image1Base64);
      const image2Buffer = this.base64ToBuffer(image2Base64);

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
      const response = await this.httpClient.post<PythonFacialResponse>(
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
        `Similarity: ${response.data.similarity}, Time: ${processingTime}ms`,
      );

      // Converter resposta Python para formato esperado
      return this.mapPythonResponseToComparisonResult(response.data);

    } catch (error) {
      const processingTime = Date.now() - startTime;
      this.logger.error(
        `Facial validation failed after ${processingTime}ms: ${error.message}`,
        error.stack,
      );

      // Se o serviço Python retornar erro estruturado
      if (error.response?.data) {
        return this.mapPythonResponseToComparisonResult(error.response.data);
      }

      // Erro genérico
      throw new HttpException(
        `Facial validation service error: ${error.message}`,
        HttpStatus.SERVICE_UNAVAILABLE,
      );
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
   * Mapeia resposta do Python para FacialComparisonResult
   */
  private mapPythonResponseToComparisonResult(
    pythonResponse: PythonFacialResponse,
  ): FacialComparisonResult {
    const isMatch = pythonResponse.status === 'match';
    const hasError = pythonResponse.status === 'error';

    return {
      faceId: null, // Python service não usa faceId
      isMatch: isMatch,
      confidence: pythonResponse.similarity,
      isIdentical: pythonResponse.similarity >= 0.95,
      similarityScore: pythonResponse.similarity,
      metadata: {
        threshold: pythonResponse.threshold,
        processing_time_ms: pythonResponse.processing_time_ms,
        timestamp: pythonResponse.timestamp,
        status: pythonResponse.status,
        message: pythonResponse.message,
        service: 'python-insightface',
      },
      error: hasError ? pythonResponse.message : null,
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


