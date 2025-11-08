import { Controller, Get, Post, Body, Param, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CheckoutService } from './checkout.service';

@ApiTags('checkout')
@Controller('checkout')
export class CheckoutController {
  private readonly logger = new Logger(CheckoutController.name);

  constructor(private readonly checkoutService: CheckoutService) {}

  @Get('summary/:bookingId')
  @ApiOperation({ 
    summary: 'Get checkout summary',
    description: 'Retrieves checkout summary with consumptions and total amount'
  })
  @ApiResponse({
    status: 200,
    description: 'Checkout summary retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 400, description: 'Booking not ready for checkout' })
  async getCheckoutSummary(@Param('bookingId') bookingId: string) {
    this.logger.log(`Checkout summary requested for booking: ${bookingId}`);
    return this.checkoutService.generateCheckoutSummary(bookingId);
  }

  @Post('process/:bookingId')
  @ApiOperation({ 
    summary: 'Process checkout',
    description: 'Processes checkout for a booking with optional payment'
  })
  @ApiResponse({
    status: 200,
    description: 'Checkout processed successfully',
  })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 400, description: 'Checkout processing failed' })
  async processCheckout(
    @Param('bookingId') bookingId: string,
    @Body() body: { paymentData?: any },
  ) {
    this.logger.log(`Checkout processing requested for booking: ${bookingId}`);
    return this.checkoutService.processCheckout(bookingId, body.paymentData);
  }

  @Get('history/:guestId')
  @ApiOperation({ 
    summary: 'Get checkout history',
    description: 'Retrieves checkout history for a specific guest'
  })
  @ApiResponse({
    status: 200,
    description: 'Checkout history retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Guest not found' })
  async getCheckoutHistory(@Param('guestId') guestId: string) {
    this.logger.log(`Checkout history requested for guest: ${guestId}`);
    return this.checkoutService.getCheckoutHistory(guestId);
  }

  @Get('health')
  @ApiOperation({ 
    summary: 'Checkout service health check',
    description: 'Checks if the checkout service is healthy'
  })
  @ApiResponse({
    status: 200,
    description: 'Checkout service is healthy',
  })
  async healthCheck() {
    return {
      status: 'ok',
      message: 'Checkout service is running',
      timestamp: new Date().toISOString(),
    };
  }
}
