import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FacialValidation } from '../entities/facial-validation.entity';
import { FacialValidationId, SessionId, HotelId } from '../value-objects';
import { FacialValidationType, FacialValidationStatus } from '../enums';
import { FacialMetadata, ImageQuality, FacialLandmarks } from '../entities/facial-validation.entity';
import { AzureFaceService } from '../../infrastructure/azure-face/azure-face.service';
import { PythonFacialService } from '../../infrastructure/python-facial/python-facial.service';
import { MobileAppIntegrationService } from '../../infrastructure/external/mobile-app-integration.service';

export interface FacialComparisonResult {
  faceId: string;
  confidence: number;
  isMatch: boolean;
  landmarks?: FacialLandmarks;
  quality?: ImageQuality;
}

export interface FaceDetectionResult {
  faceId: string;
  landmarks: FacialLandmarks;
  quality: ImageQuality;
  attributes?: any;
  emotions?: any;
}

@Injectable()
export class FacialRecognitionService {
  private readonly logger = new Logger(FacialRecognitionService.name);
  private readonly defaultThreshold: number;
  private readonly minQualityScore: number;

  constructor(
    private readonly configService: ConfigService,
    private readonly azureFaceService: AzureFaceService,
    private readonly pythonFacialService: PythonFacialService,
    private readonly mobileAppService: MobileAppIntegrationService,
  ) {
    this.defaultThreshold = this.configService.get<number>('facial.threshold', 0.40);
    this.minQualityScore = this.configService.get<number>('facial.minQuality', 0.5);
  }

  /**
   * Validates image quality for facial recognition
   */
  public validateImageQuality(imageData: string): { isValid: boolean; quality?: ImageQuality; error?: string } {
    try {
      // Check if image data is provided
      if (!imageData) {
        return { isValid: false, error: 'No image data provided' };
      }

      // Check image format (should be base64)
      if (!this.isValidBase64Image(imageData)) {
        return { isValid: false, error: 'Invalid image format' };
      }

      // Check image size (max 5MB)
      const sizeInBytes = this.getBase64Size(imageData);
      if (sizeInBytes > 5 * 1024 * 1024) {
        return { isValid: false, error: 'Image size exceeds 5MB limit' };
      }

      // Simulate quality analysis
      const quality = this.analyzeImageQuality(imageData);
      
      if (quality.blur > 0.3 || quality.exposure < 0.3 || quality.noise > 0.4) {
        return { 
          isValid: false, 
          quality, 
          error: 'Image quality too low for facial recognition' 
        };
      }

      return { isValid: true, quality };
    } catch (error) {
      this.logger.error('Failed to validate image quality:', error);
      return { isValid: false, error: 'Failed to validate image quality' };
    }
  }

  /**
   * Detects faces in an image using Azure Face API
   */
  public async detectFaces(imageData: string): Promise<FaceDetectionResult[]> {
    try {
      this.logger.log('Detecting faces using Azure Face API');
      
      // Usa Azure Face API real
      const faces = await this.azureFaceService.detectFaces(imageData);
      
      this.logger.log(`Detected ${faces.length} face(s) in image via Azure`);
      return faces;
    } catch (error) {
      this.logger.error('Failed to detect faces:', error);
      throw new Error(`Face detection failed: ${error.message}`);
    }
  }

  /**
   * Compares a face with stored templates using Azure Face API
   */
  public async compareFaces(
    imageData: string,
    storedFaceId: string,
    threshold?: number,
  ): Promise<FacialComparisonResult> {
    try {
      const minThreshold = threshold || this.defaultThreshold;
      
      this.logger.log(`Comparing faces using Azure Face API (threshold: ${minThreshold})`);
      
      // 1. Detecta rosto na imagem capturada pelo totem
      const faces = await this.detectFaces(imageData);
      if (faces.length === 0) {
        this.logger.warn('No faces detected in captured image');
        return {
          faceId: '',
          confidence: 0,
          isMatch: false,
        };
      }

      const capturedFace = faces[0];
      this.logger.log(`Face detected in totem image: ${capturedFace.faceId}`);
      
      // 2. Cria Face ID do rosto capturado
      const capturedFaceId = await this.azureFaceService.createFaceTemplate(imageData);
      this.logger.log(`Created face ID for comparison: ${capturedFaceId}`);
      
      // 3. Compara com o Face ID armazenado do Mobile App usando Azure Verify
      const verificationResult = await this.azureFaceService.verifyFaces(
        capturedFaceId,
        storedFaceId,
      );

      this.logger.log(`Azure verification result: isMatch=${verificationResult.isMatch}, confidence=${verificationResult.confidence}`);

      return {
        faceId: capturedFaceId,
        confidence: verificationResult.confidence,
        isMatch: verificationResult.isMatch && verificationResult.confidence >= minThreshold,
        landmarks: capturedFace.landmarks,
        quality: capturedFace.quality,
      };
    } catch (error) {
      this.logger.error('Failed to compare faces:', error);
      throw new Error(`Face comparison failed: ${error.message}`);
    }
  }

  /**
   * Creates a facial template from image data using Azure Face API
   */
  public async createFacialTemplate(imageData: string): Promise<string> {
    try {
      this.logger.log('Creating facial template using Azure Face API');
      
      // Usa Azure Face API para criar Face ID (template)
      const faceId = await this.azureFaceService.createFaceTemplate(imageData);
      
      this.logger.log(`Created facial template (Face ID): ${faceId}`);
      return faceId;
    } catch (error) {
      this.logger.error('Failed to create facial template:', error);
      throw new Error(`Template creation failed: ${error.message}`);
    }
  }

  /**
   * Creates a facial validation entity
   */
  public createFacialValidation(
    hotelId: string,
    sessionId: string,
    type: FacialValidationType,
    imageData?: string,
  ): FacialValidation {
    return new FacialValidation({
      id: new FacialValidationId(),
      hotelId: new HotelId(hotelId),
      sessionId: new SessionId(sessionId),
      type,
      imageData,
      expiresAt: this.calculateExpiration(),
    });
  }

  /**
   * Valida facial completo: Totem → Azure → Mobile App
   * Compara rosto capturado no totem com template salvo no Mobile App
   */
  public async validateFacialWithMobileApp(
    hotelId: string,
    sessionId: string,
    reservationCode: string,
    capturedImageData: string,
  ): Promise<FacialComparisonResult> {
    try {
      this.logger.log(`Starting facial validation - Hotel: ${hotelId}, Reservation: ${reservationCode}`);

      // 1. Busca template facial do hóspede no banco do Mobile App
      const guestData = await this.mobileAppService.getFacialTemplateByReservationCode(
        reservationCode,
        hotelId,
      );

      if (!guestData) {
        this.logger.warn(`Guest not found for reservation: ${reservationCode}`);
        throw new Error('Guest not found');
      }

      if (!guestData.faceId) {
        this.logger.warn(`Guest ${guestData.guestId} has no facial template registered`);
        throw new Error('Guest has no facial template registered');
      }

      this.logger.log(`Found guest facial template - Guest: ${guestData.name}, FaceID: ${guestData.faceId}`);

      // 2. Valida qualidade da imagem capturada
      const qualityCheck = this.validateImageQuality(capturedImageData);
      if (!qualityCheck.isValid) {
        this.logger.warn(`Image quality insufficient: ${qualityCheck.error}`);
        throw new Error(`Image quality insufficient: ${qualityCheck.error}`);
      }

      // 3. Compara usando Python Facial Service (InsightFace)
      this.logger.log('Using Python Facial Service for validation');
      
      const comparisonResult = await this.pythonFacialService.validateFaces(
        guestData.facialTemplate, // Imagem de referência do cadastro
        capturedImageData,        // Imagem capturada no totem
      );

      this.logger.log(
        `Facial validation completed - Match: ${comparisonResult.isMatch}, ` +
        `Confidence: ${comparisonResult.confidence}, ` +
        `Service: ${comparisonResult.metadata?.service || 'python'}`
      );

      return comparisonResult;
    } catch (error) {
      this.logger.error(`Facial validation failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Processes facial validation result
   */
  public processValidationResult(
    validation: FacialValidation,
    result: FacialComparisonResult,
  ): void {
    if (result.isMatch && result.confidence >= this.defaultThreshold) {
      validation.markAsSuccess(
        result.faceId,
        result.confidence,
        {
          landmarks: result.landmarks,
          quality: result.quality,
        },
      );
    } else {
      validation.markAsFailed(
        `Face comparison failed: confidence=${result.confidence}, threshold=${this.defaultThreshold}`,
        'FACIAL_COMPARISON_FAILED',
      );
    }
  }

  /**
   * Validates base64 image format
   */
  private isValidBase64Image(data: string): boolean {
    const base64Regex = /^data:image\/(png|jpeg|jpg|jpeg);base64,/;
    return base64Regex.test(data);
  }

  /**
   * Gets size of base64 image in bytes
   */
  private getBase64Size(data: string): number {
    const base64 = data.split(',')[1] || data;
    const padding = (base64.match(/=/g) || []).length;
    return Math.floor((base64.length * 3) / 4) - padding;
  }

  /**
   * Analyzes image quality (simulated)
   */
  private analyzeImageQuality(imageData: string): ImageQuality {
    // This would use actual image analysis libraries
    // For now, we'll simulate quality analysis
    return {
      blur: Math.random() * 0.2,
      exposure: 0.6 + Math.random() * 0.4,
      noise: Math.random() * 0.3,
      brightness: 0.5 + Math.random() * 0.5,
      contrast: 0.4 + Math.random() * 0.6,
    };
  }


  /**
   * Calculates expiration time for facial validation
   */
  private calculateExpiration(seconds: number = 300): Date {
    const expiration = new Date();
    expiration.setSeconds(expiration.getSeconds() + seconds);
    return expiration;
  }
}
