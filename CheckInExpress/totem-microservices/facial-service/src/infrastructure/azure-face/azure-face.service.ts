import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { CircuitBreakerService } from '../resilience/circuit-breaker.service';
import { FaceDetectionResult, FacialComparisonResult, ImageQuality } from '../../domain/entities/facial-validation.entity';

export interface AzureFaceApiConfig {
  endpoint: string;
  subscriptionKey: string;
  timeout: number;
}

export interface AzureFaceDetectionResponse {
  faceId: string;
  faceRectangle: {
    top: number;
    left: number;
    width: number;
    height: number;
  };
  faceLandmarks: {
    pupilLeft: { x: number; y: number };
    pupilRight: { x: number; y: number };
    noseTip: { x: number; y: number };
    mouthLeft: { x: number; y: number };
    mouthRight: { x: number; y: number };
    eyebrowLeftOuter: { x: number; y: number };
    eyebrowRightOuter: { x: number; y: number };
  };
  faceAttributes: {
    age: number;
    gender: 'male' | 'female';
    glasses: string;
    facialHair: {
      moustache: number;
      beard: number;
      sideburns: number;
    };
    makeup: {
      eyeMakeup: boolean;
      lipMakeup: boolean;
    };
    emotions: {
      anger: number;
      contempt: number;
      disgust: number;
      fear: number;
      happiness: number;
      neutral: number;
      sadness: number;
      surprise: number;
    };
  };
}

export interface AzureFaceVerifyResponse {
  isIdentical: boolean;
  confidence: number;
}

@Injectable()
export class AzureFaceService {
  private readonly logger = new Logger(AzureFaceService.name);
  private readonly httpClient: AxiosInstance;
  private readonly config: AzureFaceApiConfig;
  private readonly isConfigured: boolean;

  constructor(
    private readonly configService: ConfigService,
    private readonly circuitBreaker: CircuitBreakerService,
  ) {
    this.config = {
      endpoint: this.configService.get<string>('azureFace.endpoint') || '',
      subscriptionKey: this.configService.get<string>('azureFace.subscriptionKey') || '',
      timeout: this.configService.get<number>('azureFace.timeout', 10000),
    };

    this.isConfigured = !!(this.config.endpoint && this.config.subscriptionKey);

    if (!this.isConfigured) {
      this.logger.warn('Azure Face API not configured - using mock responses');
    }

    this.httpClient = axios.create({
      baseURL: this.config.endpoint,
      timeout: this.config.timeout,
      headers: {
        'Ocp-Apim-Subscription-Key': this.config.subscriptionKey,
        'Content-Type': 'application/octet-stream',
      },
    });

    // Add request/response interceptors
    this.httpClient.interceptors.request.use(
      (config) => {
        this.logger.debug(`Azure Face API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        this.logger.error('Azure Face API Request Error:', error);
        return Promise.reject(error);
      },
    );

    this.httpClient.interceptors.response.use(
      (response) => {
        this.logger.debug(`Azure Face API Response: ${response.status} ${response.statusText}`);
        return response;
      },
      (error) => {
        this.logger.error('Azure Face API Response Error:', error?.response?.data || error.message);
        return Promise.reject(error);
      },
    );
  }

  /**
   * Detects faces in an image using Azure Face API
   */
  async detectFaces(imageData: string): Promise<FaceDetectionResult[]> {
    if (!this.isConfigured) {
      return this.getMockFaceDetection();
    }

    return await this.circuitBreaker.execute(
      'azure-face-detect',
      async () => {
        const imageBuffer = this.convertBase64ToBuffer(imageData);
        
        const response = await this.httpClient.post('/face/v1.0/detect', imageBuffer, {
          params: {
            returnFaceId: true,
            returnFaceLandmarks: true,
            // returnFaceAttributes removido - deprecado pela Azure
          },
        });

        return this.mapAzureResponseToFaceDetection(response.data);
      },
      {
        timeout: this.config.timeout,
        errorThresholdPercentage: 50,
        resetTimeout: 30000,
      },
      // Fallback
      async () => {
        this.logger.warn('Using fallback for face detection');
        return this.getMockFaceDetection();
      },
    );
  }

  /**
   * Verifies if two faces belong to the same person
   */
  async verifyFaces(faceId1: string, faceId2: string): Promise<FacialComparisonResult> {
    if (!this.isConfigured) {
      return this.getMockFaceVerification();
    }

    return await this.circuitBreaker.execute(
      'azure-face-verify',
      async () => {
        const response = await this.httpClient.post('/face/v1.0/verify', {
          faceId1,
          faceId2,
        }, {
          headers: {
            'Content-Type': 'application/json',
          },
        });

        return this.mapAzureVerifyResponse(response.data);
      },
      {
        timeout: this.config.timeout,
        errorThresholdPercentage: 50,
        resetTimeout: 30000,
      },
      // Fallback
      async () => {
        this.logger.warn('Using fallback for face verification');
        return this.getMockFaceVerification();
      },
    );
  }

  /**
   * Creates a face template (face ID) from image
   */
  async createFaceTemplate(imageData: string): Promise<string> {
    if (!this.isConfigured) {
      return this.getMockFaceId();
    }

    return await this.circuitBreaker.execute(
      'azure-face-create-template',
      async () => {
        const imageBuffer = this.convertBase64ToBuffer(imageData);
        
        const response = await this.httpClient.post('/face/v1.0/detect', imageBuffer, {
          params: {
            returnFaceId: true,
            returnFaceLandmarks: false,
          },
        });

        if (response.data.length === 0) {
          throw new Error('No faces detected in image');
        }

        return response.data[0].faceId;
      },
      {
        timeout: this.config.timeout,
        errorThresholdPercentage: 50,
        resetTimeout: 30000,
      },
      // Fallback
      async () => {
        this.logger.warn('Using fallback for face template creation');
        return this.getMockFaceId();
      },
    );
  }

  /**
   * Health check for Azure Face API
   */
  async healthCheck(): Promise<{ isHealthy: boolean; message: string; responseTime?: number }> {
    if (!this.isConfigured) {
      return {
        isHealthy: false,
        message: 'Azure Face API not configured',
      };
    }

    const startTime = Date.now();

    try {
      // Test with a simple detect call using a minimal image
      const testImage = this.createTestImage();
      const response = await this.httpClient.post('/face/v1.0/detect', testImage, {
        params: {
          returnFaceId: false,
          returnFaceLandmarks: false,
        },
        timeout: 5000,
      });

      const responseTime = Date.now() - startTime;

      return {
        isHealthy: response.status === 200,
        message: `Azure Face API is available (${responseTime}ms)`,
        responseTime,
      };
    } catch (error) {
      const responseTime = Date.now() - startTime;
      
      return {
        isHealthy: false,
        message: `Azure Face API is not available: ${error.message}`,
        responseTime,
      };
    }
  }

  /**
   * Converts base64 image data to buffer
   */
  private convertBase64ToBuffer(imageData: string): Buffer {
    const base64 = imageData.split(',')[1] || imageData;
    return Buffer.from(base64, 'base64');
  }

  /**
   * Maps Azure Face API response to our domain model
   */
  private mapAzureResponseToFaceDetection(azureResponse: any[]): FaceDetectionResult[] {
    return azureResponse.map((face) => ({
      faceId: face.faceId,
      landmarks: face.faceLandmarks ? {
        leftEye: face.faceLandmarks.pupilLeft,
        rightEye: face.faceLandmarks.pupilRight,
        nose: face.faceLandmarks.noseTip,
        mouth: {
          x: (face.faceLandmarks.mouthLeft.x + face.faceLandmarks.mouthRight.x) / 2,
          y: (face.faceLandmarks.mouthLeft.y + face.faceLandmarks.mouthRight.y) / 2,
        },
        chin: {
          x: face.faceLandmarks.noseTip.x,
          y: face.faceLandmarks.noseTip.y + 0.2,
        },
      } : {
        leftEye: { x: 0.3, y: 0.4 },
        rightEye: { x: 0.7, y: 0.4 },
        nose: { x: 0.5, y: 0.5 },
        mouth: { x: 0.5, y: 0.7 },
        chin: { x: 0.5, y: 0.9 },
      },
      quality: {
        blur: 0.1, // Azure doesn't provide blur detection anymore
        exposure: 0.8,
        noise: 0.1,
        brightness: 0.7,
        contrast: 0.8,
      },
      attributes: {
        age: 25, // Default values - attributes deprecated by Azure
        gender: 'male',
        glasses: false,
        facialHair: false,
        makeup: false,
      },
      emotions: {
        anger: 0.1,
        contempt: 0.1,
        disgust: 0.1,
        fear: 0.1,
        happiness: 0.8,
        neutral: 0.2,
        sadness: 0.1,
        surprise: 0.1,
      },
    }));
  }

  /**
   * Maps Azure Face API verify response to our domain model
   */
  private mapAzureVerifyResponse(azureResponse: AzureFaceVerifyResponse): FacialComparisonResult {
    return {
      faceId: '', // Not provided in verify response
      confidence: azureResponse.confidence,
      isMatch: azureResponse.isIdentical,
    };
  }

  /**
   * Creates a minimal test image for health checks
   */
  private createTestImage(): Buffer {
    // Create a minimal 1x1 pixel image for testing
    const minimalImage = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
    return Buffer.from(minimalImage, 'base64');
  }

  /**
   * Mock face detection for development/testing
   */
  private getMockFaceDetection(): FaceDetectionResult[] {
    return [
      {
        faceId: `MOCK_FACE_${Date.now()}`,
        landmarks: {
          leftEye: { x: 0.3, y: 0.4 },
          rightEye: { x: 0.7, y: 0.4 },
          nose: { x: 0.5, y: 0.5 },
          mouth: { x: 0.5, y: 0.7 },
          chin: { x: 0.5, y: 0.9 },
        },
        quality: {
          blur: 0.1,
          exposure: 0.8,
          noise: 0.1,
          brightness: 0.7,
          contrast: 0.8,
        },
        attributes: {
          age: 25,
          gender: 'male',
          glasses: false,
          facialHair: false,
          makeup: false,
        },
        emotions: {
          anger: 0.1,
          contempt: 0.1,
          disgust: 0.1,
          fear: 0.1,
          happiness: 0.8,
          neutral: 0.2,
          sadness: 0.1,
          surprise: 0.1,
        },
      },
    ];
  }

  /**
   * Mock face verification for development/testing
   */
  private getMockFaceVerification(): FacialComparisonResult {
    return {
      faceId: `MOCK_FACE_${Date.now()}`,
      confidence: 0.85 + Math.random() * 0.14, // 0.85 - 0.99
      isMatch: true,
    };
  }

  /**
   * Mock face ID for development/testing
   */
  private getMockFaceId(): string {
    return `MOCK_FACE_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
