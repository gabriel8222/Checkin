import {
  Controller,
  All,
  Req,
  Res,
  UseGuards,
  Logger,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { ProxyService } from './proxy.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('proxy')
@Controller()
export class ProxyController {
  private readonly logger = new Logger(ProxyController.name);

  constructor(private readonly proxyService: ProxyService) {}

  @All('auth/*')
  @ApiOperation({ summary: 'Proxy to Auth Service' })
  @ApiResponse({ status: 200, description: 'Request proxied successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 502, description: 'Bad Gateway - Service unavailable' })
  async proxyToAuth(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('auth', req, res);
  }

  @All('bookings/*')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Proxy to Booking Service' })
  @ApiResponse({ status: 200, description: 'Request proxied successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 502, description: 'Bad Gateway - Service unavailable' })
  async proxyToBooking(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('booking', req, res);
  }

  @All('rooms/*')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Proxy to Booking Service - Rooms' })
  @ApiResponse({ status: 200, description: 'Request proxied successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 502, description: 'Bad Gateway - Service unavailable' })
  async proxyToRooms(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('booking', req, res);
  }

  @All('room-types*')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Proxy to Booking Service - Room Types' })
  @ApiResponse({ status: 200, description: 'Request proxied successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 502, description: 'Bad Gateway - Service unavailable' })
  async proxyToRoomTypes(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('booking', req, res);
  }

  @All('guests/*')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Proxy to Guest Service' })
  @ApiResponse({ status: 200, description: 'Request proxied successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 502, description: 'Bad Gateway - Service unavailable' })
  async proxyToGuest(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('guest', req, res);
  }

  @All('payments/*')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Proxy to Payment Service' })
  @ApiResponse({ status: 200, description: 'Request proxied successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 502, description: 'Bad Gateway - Service unavailable' })
  async proxyToPayment(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('payment', req, res);
  }

  @All('payments')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Proxy to Payment Service for payments endpoint' })
  @ApiResponse({ status: 200, description: 'Request proxied successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 502, description: 'Bad Gateway - Service unavailable' })
  async proxyToPaymentList(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('payment', req, res);
  }

  @All('notifications/*')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Proxy to Notification Service' })
  @ApiResponse({ status: 200, description: 'Request proxied successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 502, description: 'Bad Gateway - Service unavailable' })
  async proxyToNotification(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('notification', req, res);
  }

  @All('hotels/*')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Proxy to Hotel Management Service' })
  @ApiResponse({ status: 200, description: 'Request proxied successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 502, description: 'Bad Gateway - Service unavailable' })
  async proxyToHotelManagement(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('hotel-management', req, res);
  }

  @All('communications/*')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Proxy to Communication Service' })
  @ApiResponse({ status: 200, description: 'Request proxied successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 502, description: 'Bad Gateway - Service unavailable' })
  async proxyToCommunication(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('communication', req, res);
  }

  @All('consumptions/*')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Proxy to Consumption Service' })
  @ApiResponse({ status: 200, description: 'Request proxied successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 502, description: 'Bad Gateway - Service unavailable' })
  async proxyToConsumption(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('consumption', req, res);
  }

  @All('consumptions')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Proxy to Consumption Service for consumptions endpoints' })
  @ApiResponse({ status: 200, description: 'Request proxied successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 502, description: 'Bad Gateway - Service unavailable' })
  async proxyToConsumptions(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('consumption', req, res);
  }

  @All('sync/*')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Proxy to Consumption Service for sync endpoints' })
  @ApiResponse({ status: 200, description: 'Request proxied successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 502, description: 'Bad Gateway - Service unavailable' })
  async proxyToSync(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('consumption', req, res);
  }

  @All('categories*')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Proxy to Consumption Service for categories endpoints' })
  @ApiResponse({ status: 200, description: 'Request proxied successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 502, description: 'Bad Gateway - Service unavailable' })
  async proxyToCategories(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('consumption', req, res);
  }

  @All('items*')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Proxy to Consumption Service for items endpoints' })
  @ApiResponse({ status: 200, description: 'Request proxied successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 502, description: 'Bad Gateway - Service unavailable' })
  async proxyToItems(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('consumption', req, res);
  }

  @All('hotel-portal/*')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Proxy to Hotel Management Service for portal endpoints' })
  @ApiResponse({ status: 200, description: 'Request proxied successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 502, description: 'Bad Gateway - Service unavailable' })
  async proxyToHotelPortal(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('hotel-management', req, res);
  }

  @All('bookings')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Proxy to Booking Service for bookings endpoints' })
  @ApiResponse({ status: 200, description: 'Request proxied successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 502, description: 'Bad Gateway - Service unavailable' })
  async proxyToBookings(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('booking', req, res);
  }

  @All('rooms')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Proxy to Booking Service for rooms endpoints' })
  @ApiResponse({ status: 200, description: 'Request proxied successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 502, description: 'Bad Gateway - Service unavailable' })
  async proxyToRoomsEndpoint(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('booking', req, res);
  }

  @All('financial/*')
  @ApiOperation({ summary: 'Proxy to Financial Service' })
  @ApiResponse({ status: 200, description: 'Request proxied successfully' })
  @ApiResponse({ status: 502, description: 'Bad Gateway - Service unavailable' })
  async proxyToFinancial(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('financial', req, res);
  }

  @All('superadmin/*')
  @ApiOperation({ summary: 'Proxy to SuperAdmin Service' })
  @ApiResponse({ status: 200, description: 'Request proxied successfully' })
  @ApiResponse({ status: 502, description: 'Bad Gateway - Service unavailable' })
  async proxyToSuperAdmin(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('superadmin', req, res);
  }

  @All('partnership/*')
  @ApiOperation({ summary: 'Proxy to Notification Service for partnership requests' })
  @ApiResponse({ status: 200, description: 'Request proxied successfully' })
  @ApiResponse({ status: 502, description: 'Bad Gateway - Service unavailable' })
  async proxyToPartnership(@Req() req: Request, @Res() res: Response) {
    return this.proxyRequest('notification', req, res);
  }

  private async proxyRequest(
    serviceName: string,
    req: Request,
    res: Response,
  ): Promise<void> {
    try {
      // Extract path after service name
      let path = req.path.replace(`/${serviceName}`, '') || '/';
      
      // Special handling for auth service - send full path
      if (serviceName === 'auth') {
        // Keep the full path as is: /api/v1/auth/login
        path = req.path;
      }
      
      // Special handling for bookings - keep the full path with /api/v1
      if (serviceName === 'booking') {
        // Keep the full path as is: /api/v1/bookings
        path = req.path;
      }
      
      // Special handling for financial - keep the full path with /api/v1
      if (serviceName === 'financial') {
        // Keep the full path as is: /api/v1/financial/...
        path = req.path;
      }
      
      // Special handling for hotel-management - keep the full path with /api/v1
      if (serviceName === 'hotel-management') {
        // Keep the full path as is: /api/v1/hotel-portal/...
        path = req.path;
      }
      
      // Special handling for consumption - keep the full path with /api/v1
      if (serviceName === 'consumption') {
        // Keep the full path as is: /api/v1/consumptions/...
        path = req.path;
      }
      
      // Special handling for payment - keep the full path with /api/v1
      if (serviceName === 'payment') {
        // Keep the full path as is: /api/v1/payments/...
        path = req.path;
      }
      
      // Prepare headers
      const headers: Record<string, string> = {};
      
      // Forward important headers
      const forwardHeaders = [
        'authorization',
        'content-type',
        'x-request-id',
        'x-idempotency-key',
        'traceparent',
        'user-agent',
      ];
      
      forwardHeaders.forEach((header) => {
        const value = req.headers[header];
        if (value) {
          headers[header] = Array.isArray(value) ? value[0] : value;
        }
      });

      // Add user information if available
      if ((req as any).user) {
        headers['x-user-id'] = (req as any).user.sub;
        headers['x-user-email'] = (req as any).user.email;
        headers['x-user-roles'] = JSON.stringify((req as any).user.roles);
      }

      // Proxy the request
      const response = await this.proxyService.proxyRequest(
        serviceName,
        req.method,
        path,
        req.body,
        headers,
      );

      // Set response headers
      Object.entries(response.headers).forEach(([key, value]) => {
        if (key.toLowerCase() !== 'transfer-encoding') {
          res.setHeader(key, value as string);
        }
      });

      // Set status and send response
      res.status(response.status).json(response.data);
    } catch (error: any) {
      this.logger.error(
        `Proxy error for ${serviceName}: ${error.message}`,
        error.stack,
      );

      if (error instanceof HttpException) {
        res.status(error.getStatus()).json(error.getResponse());
      } else {
        res.status(HttpStatus.BAD_GATEWAY).json({
          statusCode: HttpStatus.BAD_GATEWAY,
          message: 'Service temporarily unavailable',
          error: 'Bad Gateway',
        });
      }
    }
  }
}
