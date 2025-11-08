import { Injectable, Logger } from '@nestjs/common';
import { Validation } from '../entities/validation.entity';
import { ValidationId, SessionId } from '../value-objects';
import { ValidationType, ValidationMethod, ValidationStatus } from '../enums';

export interface QRCodeData {
  sessionId: string;
  reservationCode: string;
  guestId: string;
  hotelId: string;
  expiresAt: Date;
  signature?: string;
}

export interface QRValidationResult {
  success: boolean;
  message: string;
  data?: QRCodeData;
  errorCode?: string;
}

@Injectable()
export class QRValidationService {
  private readonly logger = new Logger(QRValidationService.name);

  /**
   * Parses QR code data
   */
  public parseQRCode(qrData: string): QRCodeData | null {
    try {
      // QR code should be a base64 encoded JSON
      const decoded = Buffer.from(qrData, 'base64').toString('utf-8');
      const parsed = JSON.parse(decoded);

      if (!this.isValidQRFormat(parsed)) {
        return null;
      }

      return {
        sessionId: parsed.sessionId,
        reservationCode: parsed.reservationCode,
        guestId: parsed.guestId,
        hotelId: parsed.hotelId,
        expiresAt: new Date(parsed.expiresAt),
        signature: parsed.signature,
      };
    } catch (error) {
      this.logger.error('Failed to parse QR code:', error);
      return null;
    }
  }

  /**
   * Validates QR code format
   */
  private isValidQRFormat(data: any): boolean {
    return (
      data &&
      typeof data.sessionId === 'string' &&
      typeof data.reservationCode === 'string' &&
      typeof data.guestId === 'string' &&
      typeof data.hotelId === 'string' &&
      typeof data.expiresAt === 'string'
    );
  }

  /**
   * Validates QR code data
   */
  public validateQRCode(qrData: string): QRValidationResult {
    const parsed = this.parseQRCode(qrData);

    if (!parsed) {
      return {
        success: false,
        message: 'Invalid QR code format',
        errorCode: 'QR_CODE_INVALID',
      };
    }

    if (this.isExpired(parsed.expiresAt)) {
      return {
        success: false,
        message: 'QR code has expired',
        errorCode: 'QR_CODE_EXPIRED',
      };
    }

    return {
      success: true,
      message: 'QR code is valid',
      data: parsed,
    };
  }

  /**
   * Validates manual reservation code
   */
  public validateManualCode(code: string): QRValidationResult {
    if (!code || code.trim().length === 0) {
      return {
        success: false,
        message: 'Reservation code cannot be empty',
        errorCode: 'INVALID_CODE',
      };
    }

    // Validate format (should be like RES123456)
    const reservationCodeRegex = /^RES\d{6,}$/;
    if (!reservationCodeRegex.test(code.trim())) {
      return {
        success: false,
        message: 'Invalid reservation code format',
        errorCode: 'INVALID_CODE_FORMAT',
      };
    }

    return {
      success: true,
      message: 'Reservation code is valid',
      data: {
        reservationCode: code.trim().toUpperCase(),
      },
    };
  }

  /**
   * Creates a QR validation entity
   */
  public createQRValidation(
    sessionId: string,
    method: ValidationMethod,
    qrData?: string,
    reservationCode?: string,
  ): Validation {
    return new Validation({
      id: new ValidationId(),
      sessionId: new SessionId(sessionId),
      type: ValidationType.QR_CODE,
      method,
      data: {
        qrData,
        reservationCode,
      },
      expiresAt: this.calculateExpiration(),
    });
  }

  /**
   * Processes QR validation result
   */
  public processValidationResult(
    validation: Validation,
    result: QRValidationResult,
  ): void {
    if (result.success) {
      validation.markAsSuccess({
        success: true,
        message: result.message,
        data: result.data,
      });
    } else {
      validation.markAsFailed({
        success: false,
        message: result.message,
        errorCode: result.errorCode,
      });
    }
  }

  /**
   * Checks if QR code is expired
   */
  private isExpired(expiresAt: Date): boolean {
    return new Date() > expiresAt;
  }

  /**
   * Calculates expiration time for QR validation
   */
  private calculateExpiration(seconds: number = 300): Date {
    const expiration = new Date();
    expiration.setSeconds(expiration.getSeconds() + seconds);
    return expiration;
  }

  /**
   * Generates a QR code for testing
   */
  public generateTestQRCode(data: {
    sessionId: string;
    reservationCode: string;
    guestId: string;
    hotelId: string;
  }): string {
    const qrData: QRCodeData = {
      ...data,
      expiresAt: this.calculateExpiration(),
    };

    const json = JSON.stringify(qrData);
    return Buffer.from(json).toString('base64');
  }

  /**
   * Scans QR code from image data
   */
  public async scanQRFromImage(imageData: string): Promise<QRValidationResult> {
    try {
      // This would integrate with QR scanning library like jsQR
      // For now, we'll simulate the scanning process
      
      if (!imageData || !imageData.startsWith('data:image/')) {
        return {
          success: false,
          message: 'Invalid image data format',
          errorCode: 'INVALID_IMAGE',
        };
      }

      // Simulate QR code extraction from image
      // In real implementation, this would use jsQR or similar library
      const mockQRData = this.generateTestQRCode({
        sessionId: 'SESSION_123',
        reservationCode: 'RES123456',
        guestId: 'GUEST_123',
        hotelId: 'HOTEL_123',
      });

      return this.validateQRCode(mockQRData);
    } catch (error) {
      this.logger.error('Failed to scan QR from image:', error);
      return {
        success: false,
        message: 'Failed to scan QR code from image',
        errorCode: 'SCAN_FAILED',
      };
    }
  }
}
