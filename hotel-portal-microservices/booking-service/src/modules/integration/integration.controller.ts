import { Controller, Post, Body, Get, Param, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { NFCCardService } from './nfc-card.service';

@ApiTags('integration')
@Controller('integration')
export class IntegrationController {
  private readonly logger = new Logger(IntegrationController.name);

  constructor(private readonly nfcCardService: NFCCardService) {}

  @Post('nfc/generate')
  @ApiOperation({ 
    summary: 'Generate NFC data',
    description: 'Generates NFC data for mobile app integration'
  })
  @ApiResponse({
    status: 200,
    description: 'NFC data generated successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid data' })
  async generateNFCData(@Body() body: {
    bookingId: string;
    keyCode: string;
    guestData: any;
    roomData: any;
    hotelData: any;
  }) {
    this.logger.log(`NFC data generation requested for booking: ${body.bookingId}`);
    return this.nfcCardService.generateNFCData(
      body.bookingId,
      body.keyCode,
      body.guestData,
      body.roomData,
      body.hotelData,
    );
  }

  @Post('card/print')
  @ApiOperation({ 
    summary: 'Generate card print data',
    description: 'Generates card print data for totem integration'
  })
  @ApiResponse({
    status: 200,
    description: 'Card print data generated successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid data' })
  async generateCardPrintData(@Body() body: {
    bookingId: string;
    keyCode: string;
    guestData: any;
    roomData: any;
    hotelData: any;
  }) {
    this.logger.log(`Card print data generation requested for booking: ${body.bookingId}`);
    return this.nfcCardService.generateCardPrintData(
      body.bookingId,
      body.keyCode,
      body.guestData,
      body.roomData,
      body.hotelData,
    );
  }

  @Post('nfc/validate')
  @ApiOperation({ 
    summary: 'Validate NFC code',
    description: 'Validates NFC code from mobile app'
  })
  @ApiResponse({
    status: 200,
    description: 'NFC code validation result',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid NFC code' })
  async validateNFCCode(@Body() body: { nfcCode: string }) {
    this.logger.log(`NFC code validation requested`);
    return this.nfcCardService.validateNFCCode(body.nfcCode);
  }

  @Post('door/access')
  @ApiOperation({ 
    summary: 'Process door access',
    description: 'Processes door access using NFC code'
  })
  @ApiResponse({
    status: 200,
    description: 'Door access processed successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid access data' })
  async processDoorAccess(@Body() body: { nfcCode: string; roomNumber: string }) {
    this.logger.log(`Door access requested for room: ${body.roomNumber}`);
    return this.nfcCardService.processDoorAccess(body.nfcCode, body.roomNumber);
  }

  @Get('health')
  @ApiOperation({ 
    summary: 'Integration service health check',
    description: 'Checks if the integration service is healthy'
  })
  @ApiResponse({
    status: 200,
    description: 'Integration service is healthy',
  })
  async healthCheck() {
    return {
      status: 'ok',
      message: 'Integration service is running',
      timestamp: new Date().toISOString(),
      services: {
        nfc: 'available',
        cardPrint: 'available',
        doorAccess: 'available',
      },
    };
  }
}
