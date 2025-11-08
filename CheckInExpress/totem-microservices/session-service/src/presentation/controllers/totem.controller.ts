/**
 * Totem Controller
 * Endpoints principais para operações do totem
 */
import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  HttpStatus,
  HttpException,
  Logger,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiConsumes,
} from '@nestjs/swagger';
import axios from 'axios';
import * as FormData from 'form-data';

// Use Cases
import { CheckInUseCase } from '../../application/use-cases/check-in.use-case';
import { CheckOutUseCase } from '../../application/use-cases/check-out.use-case';

// Services
import { WebIntegrationService } from '../../infrastructure/web-integration/web-integration.service';

// DTOs
import {
  CheckInRequestDto,
  CheckOutRequestDto,
  GetBookingDataDto,
} from '../dto/totem.dto';

@ApiTags('totem')
@Controller('api/v1/totem')
export class TotemController {
  private readonly logger = new Logger(TotemController.name);

  constructor(
    private readonly checkInUseCase: CheckInUseCase,
    private readonly checkOutUseCase: CheckOutUseCase,
    private readonly webIntegration: WebIntegrationService,
  ) {}

  /**
   * Lista hotéis disponíveis para o totem
   */
  @Get('hotels')
  @ApiOperation({
    summary: 'List available hotels',
    description: 'Retrieves all active hotels from web module for totem selection',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Hotels retrieved successfully',
  })
  async getHotels() {
    try {
      this.logger.log('Fetching available hotels for totem');

      const hotels = await this.webIntegration.getAvailableHotels();

      return {
        success: true,
        data: hotels,
        message: `${hotels.length} hotéis disponíveis`,
      };
    } catch (error) {
      this.logger.error(`Failed to fetch hotels: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          error: 'HotelFetchFailed',
          message: 'Falha ao buscar hotéis disponíveis',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Busca dados de hotel específico
   */
  @Get('hotels/:hotelId')
  @ApiOperation({
    summary: 'Get hotel details',
    description: 'Retrieves detailed information about a specific hotel',
  })
  @ApiParam({ name: 'hotelId', description: 'Hotel ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Hotel data retrieved successfully',
  })
  async getHotelDetails(@Param('hotelId') hotelId: string) {
    try {
      this.logger.log(`Fetching hotel details: ${hotelId}`);

      const hotel = await this.webIntegration.getHotelById(hotelId);

      return {
        success: true,
        data: hotel,
        message: 'Dados do hotel recuperados',
      };
    } catch (error) {
      this.logger.error(`Failed to fetch hotel: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          error: 'HotelNotFound',
          message: 'Hotel não encontrado',
        },
        HttpStatus.NOT_FOUND,
      );
    }
  }

  /**
   * Busca dados da reserva por QR Code (código + CPF)
   */
  @Post('booking/lookup')
  @ApiOperation({
    summary: 'Lookup booking by QR Code data',
    description: 'Searches for booking using reservation code and optional CPF',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Booking found successfully',
  })
  async lookupBooking(@Body() dto: GetBookingDataDto) {
    try {
      this.logger.log(`Looking up booking - Code: ${dto.reservationCode}`);

      const booking = dto.cpf
        ? await this.webIntegration.getBookingByReservationCode(dto.reservationCode, dto.cpf)
        : await this.webIntegration.getBookingByCode(dto.reservationCode);

      return {
        success: true,
        data: booking,
        message: 'Reserva encontrada',
      };
    } catch (error) {
      this.logger.error(`Booking lookup failed: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          error: 'BookingNotFound',
          message: 'Reserva não encontrada. Verifique o código e CPF.',
        },
        HttpStatus.NOT_FOUND,
      );
    }
  }

  /**
   * Realiza check-in completo
   */
  @Post('checkin')
  @ApiOperation({
    summary: 'Perform check-in',
    description: 'Complete check-in process with facial validation and card printing',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Check-in completed successfully',
  })
  async checkIn(@Body() dto: CheckInRequestDto) {
    try {
      this.logger.log(
        `Check-in requested - Reservation: ${dto.reservationCode}, Hotel: ${dto.hotelId}`
      );

      const result = await this.checkInUseCase.execute(dto);

      return result;
    } catch (error) {
      this.logger.error(`Check-in failed: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          error: 'CheckInFailed',
          message: error.message || 'Falha ao realizar check-in',
        },
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Realiza check-out completo
   */
  @Post('checkout')
  @ApiOperation({
    summary: 'Perform check-out',
    description: 'Complete check-out process with payment calculation and optional invoice',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Check-out completed successfully',
  })
  async checkOut(@Body() dto: CheckOutRequestDto) {
    try {
      this.logger.log(
        `Check-out requested - Reservation: ${dto.reservationCode}, Hotel: ${dto.hotelId}`
      );

      const result = await this.checkOutUseCase.execute(dto);

      return result;
    } catch (error) {
      this.logger.error(`Check-out failed: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          error: 'CheckOutFailed',
          message: error.message || 'Falha ao realizar check-out',
        },
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Busca pagamentos pendentes
   */
  @Get('booking/:bookingId/payments')
  @ApiOperation({
    summary: 'Get pending payments',
    description: 'Retrieves pending payments for a booking (accommodation + consumption)',
  })
  @ApiParam({ name: 'bookingId', description: 'Booking ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Payments retrieved successfully',
  })
  async getPendingPayments(@Param('bookingId') bookingId: string) {
    try {
      this.logger.log(`Fetching pending payments for booking: ${bookingId}`);

      const paymentsData = await this.webIntegration.getPendingPayments(bookingId);

      return {
        success: true,
        data: paymentsData,
        message: `Total a pagar: R$ ${paymentsData.totalAmount.toFixed(2)}`,
      };
    } catch (error) {
      this.logger.error(`Failed to fetch payments: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          error: 'PaymentsFetchFailed',
          message: 'Falha ao buscar pagamentos',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Criar nova sessão no totem
   */
  @Post('session/create')
  @ApiOperation({
    summary: 'Create totem session',
    description: 'Creates a new session for check-in or check-out operation',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Session created successfully',
  })
  async createSession(@Body() body: { operationType: 'CHECKIN' | 'CHECKOUT'; totemId: string; timestamp: string }) {
    try {
      this.logger.log(`Creating session - Type: ${body.operationType}, Totem: ${body.totemId}`);

      // Por enquanto, retorna sessão mockada
      // TODO: Implementar criação real de sessão no banco
      const sessionId = `SESSION_${Date.now()}`;

      return {
        sessionId,
        totemId: body.totemId,
        operationType: body.operationType,
        status: 'ACTIVE',
        startedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(), // +30 minutos
      };
    } catch (error) {
      this.logger.error(`Failed to create session: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          error: 'SessionCreationFailed',
          message: 'Falha ao criar sessão',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Obter dados da sessão
   */
  @Get('session/:sessionId')
  @ApiOperation({
    summary: 'Get session data',
    description: 'Retrieves session data by ID',
  })
  @ApiParam({ name: 'sessionId', description: 'Session ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Session data retrieved successfully',
  })
  async getSession(@Param('sessionId') sessionId: string) {
    try {
      this.logger.log(`Fetching session: ${sessionId}`);

      // TODO: Buscar sessão real do banco
      // Por enquanto, retorna dados mockados
      return {
        id: sessionId,
        totemId: 'TOTEM_001',
        operationType: 'CHECKIN',
        status: 'ACTIVE',
        startedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      };
    } catch (error) {
      this.logger.error(`Failed to fetch session: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          error: 'SessionNotFound',
          message: 'Sessão não encontrada',
        },
        HttpStatus.NOT_FOUND,
      );
    }
  }

  /**
   * Obter dados do checkout
   */
  @Get('checkout/data')
  @ApiOperation({
    summary: 'Get checkout data',
    description: 'Retrieves checkout data with consumptions and costs',
  })
  @ApiQuery({ name: 'reservationCode', required: true })
  @ApiQuery({ name: 'checkinId', required: false })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Checkout data retrieved successfully',
  })
  async getCheckoutData(
    @Query('reservationCode') reservationCode: string,
    @Query('checkinId') checkinId?: string,
  ) {
    try {
      this.logger.log(`Fetching checkout data - Reservation: ${reservationCode}`);

      // Buscar reserva
      const booking = await this.webIntegration.getBookingByCode(reservationCode);

      // Buscar pagamentos pendentes
      const payments = await this.webIntegration.getPendingPayments(booking.id);

      // Buscar hotel
      const hotel = await this.webIntegration.getHotelById(booking.hotelId);

      return {
        hotelName: hotel.name,
        hotelAddress: `${hotel.address}, ${hotel.city}, ${hotel.state}, ${hotel.zipCode}`,
        guestName: booking.guest.name,
        guestEmail: booking.guest.email,
        roomNumber: booking.room.number,
        checkinDate: booking.checkInDate,
        checkoutDate: new Date().toISOString(),
        reservationCode: booking.reservationCode,
        items: payments.payments.map(payment => ({
          id: payment.id,
          description: payment.description,
          quantity: 1,
          unitPrice: payment.amount,
          totalPrice: payment.amount,
          category: payment.type.toUpperCase(),
        })),
        summary: {
          subtotal: payments.accommodationCost + payments.consumptionCost,
          taxes: 0,
          fees: 0,
          discounts: 0,
          total: payments.totalAmount,
        },
      };
    } catch (error) {
      this.logger.error(`Failed to fetch checkout data: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          error: 'CheckoutDataFailed',
          message: 'Falha ao buscar dados do checkout',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Processar conclusão de check-in
   */
  @Post('checkin/completed')
  @ApiOperation({
    summary: 'Process check-in completion',
    description: 'Finalizes check-in process',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Check-in completed successfully',
  })
  async completeCheckin(@Body() body: any) {
    try {
      this.logger.log(`Processing check-in completion - Session: ${body.sessionId}`);

      // TODO: Atualizar status da sessão no banco
      // Por enquanto, retorna sucesso

      return {
        success: true,
        message: 'Check-in processado com sucesso',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(`Failed to complete check-in: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          error: 'CheckinCompletionFailed',
          message: 'Falha ao processar check-in',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Processar conclusão de check-out
   */
  @Post('checkout/completed')
  @ApiOperation({
    summary: 'Process check-out completion',
    description: 'Finalizes check-out process',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Check-out completed successfully',
  })
  async completeCheckout(@Body() body: any) {
    try {
      this.logger.log(`Processing check-out completion - Session: ${body.sessionId}`);

      // TODO: Atualizar status da sessão no banco
      // Por enquanto, retorna sucesso

      return {
        success: true,
        message: 'Check-out processado com sucesso',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(`Failed to complete check-out: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          error: 'CheckoutCompletionFailed',
          message: 'Falha ao processar check-out',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Codificar cartão NFC
   */
  @Post('card/encode')
  @ApiOperation({
    summary: 'Encode NFC card',
    description: 'Encodes room key card',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Card encoded successfully',
  })
  async encodeCard(@Body() body: { roomNumber: string; guestName: string; checkinDate: string; checkoutDate: string }) {
    try {
      this.logger.log(`Encoding card for room: ${body.roomNumber}, Guest: ${body.guestName}`);

      // TODO: Implementar codificação real do cartão
      // Por enquanto, retorna sucesso mockado

      return {
        success: true,
        message: 'Cartão codificado com sucesso',
        cardData: {
          roomNumber: body.roomNumber,
          guestName: body.guestName,
          checkinDate: body.checkinDate,
          checkoutDate: body.checkoutDate,
          cardNumber: `CARD-${Date.now()}`,
          encodedAt: new Date().toISOString(),
          expiresAt: body.checkoutDate,
        },
      };
    } catch (error) {
      this.logger.error(`Failed to encode card: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          error: 'CardEncodingFailed',
          message: 'Falha ao codificar cartão',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Imprimir recibo
   */
  @Post('print/receipt')
  @ApiOperation({
    summary: 'Print receipt',
    description: 'Sends receipt to printer',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Receipt printed successfully',
  })
  async printReceipt(@Body() body: { checkoutData: any; timestamp: string }) {
    try {
      this.logger.log('Printing receipt');

      // TODO: Implementar impressão real
      // Por enquanto, retorna sucesso mockado

      return {
        success: true,
        message: 'Recibo enviado para impressão',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(`Failed to print receipt: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          error: 'PrintFailed',
          message: 'Falha ao imprimir recibo',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Validar reconhecimento facial (REAL com Python Service)
   */
  @Post('facial/validate')
  @UseInterceptors(FileInterceptor('image2'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Validate facial recognition',
    description: 'Validates captured photo against reference photo using Python facial recognition service',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Facial validation completed',
  })
  async validateFacial(
    @UploadedFile() capturedPhoto: Express.Multer.File,
    @Body('reservationId') reservationId: string,
    @Body('guestId') guestId: string,
  ) {
    try {
      this.logger.log(`🔍 Validando facial para reserva: ${reservationId}`);
      
      // 1. Buscar reserva no Booking Service
      const booking = await this.webIntegration.getBookingById(reservationId);
      
      if (!booking) {
        throw new HttpException(
          {
            success: false,
            match: false,
            message: 'Reserva não encontrada',
          },
          HttpStatus.NOT_FOUND
        );
      }
      
      if (!booking.facialRecognitionData) {
        throw new HttpException(
          {
            success: false,
            match: false,
            message: 'Foto de referência não encontrada para esta reserva. Por favor, procure a recepção.',
          },
          HttpStatus.NOT_FOUND
        );
      }
      
      // 2. Extrair foto de referência do banco
      const referencePhotoData = booking.facialRecognitionData;
      let referencePhotoBuffer: Buffer;
      
      this.logger.log(`📸 Extraindo foto de referência do banco...`);
      
      if (referencePhotoData.photoBase64) {
        // Converter base64 para buffer
        const base64Data = referencePhotoData.photoBase64.replace(/^data:image\/\w+;base64,/, '');
        referencePhotoBuffer = Buffer.from(base64Data, 'base64');
        this.logger.log(`✅ Foto de referência extraída do base64 (${referencePhotoBuffer.length} bytes)`);
      } else if (referencePhotoData.photoUrl) {
        // Baixar foto da URL
        this.logger.log(`📥 Baixando foto de referência da URL: ${referencePhotoData.photoUrl}`);
        const response = await axios.get(referencePhotoData.photoUrl, {
          responseType: 'arraybuffer',
          timeout: 10000,
        });
        referencePhotoBuffer = Buffer.from(response.data);
        this.logger.log(`✅ Foto de referência baixada (${referencePhotoBuffer.length} bytes)`);
      } else {
        throw new HttpException(
          {
            success: false,
            match: false,
            message: 'Formato de foto de referência inválido no banco de dados',
          },
          HttpStatus.BAD_REQUEST
        );
      }
      
      // 3. Validar foto capturada
      if (!capturedPhoto || !capturedPhoto.buffer) {
        throw new HttpException(
          {
            success: false,
            match: false,
            message: 'Foto capturada não foi recebida',
          },
          HttpStatus.BAD_REQUEST
        );
      }
      
      this.logger.log(`📸 Foto capturada recebida (${capturedPhoto.buffer.length} bytes)`);
      
      // 4. Preparar FormData para Python Service
      const formData = new FormData();
      
      // Foto de referência (do banco)
      formData.append('image1', referencePhotoBuffer, {
        filename: 'reference.jpg',
        contentType: 'image/jpeg',
      });
      
      // Foto capturada (do totem)
      formData.append('image2', capturedPhoto.buffer, {
        filename: 'captured.jpg',
        contentType: capturedPhoto.mimetype || 'image/jpeg',
      });
      
      // 5. Enviar para Python Service
      this.logger.log('📤 Enviando fotos para serviço Python (http://localhost:8000/validate_face)...');
      
      const pythonServiceUrl = process.env.FACIAL_SERVICE_URL || 'http://localhost:8000';
      
      const pythonResponse = await axios.post(
        `${pythonServiceUrl}/validate_face`,
        formData,
        {
          headers: formData.getHeaders(),
          timeout: 30000, // 30 segundos
        }
      );
      
      const pythonResult = pythonResponse.data;
      this.logger.log(`📥 Resultado Python: ${pythonResult.status} (similaridade: ${pythonResult.similarity})`);
      
      // 6. Mapear resposta do Python para formato do frontend
      const match = pythonResult.status === 'match';
      const confidence = pythonResult.similarity;
      
      return {
        success: true,
        match,
        confidence: Math.round(confidence * 1000) / 1000, // 3 casas decimais
        similarity: Math.round(confidence * 1000) / 1000,
        message: match 
          ? `Reconhecimento facial bem-sucedido! ${(confidence * 100).toFixed(1)}% de similaridade`
          : `Faces não correspondem. Apenas ${(confidence * 100).toFixed(1)}% de similaridade (mínimo: ${(pythonResult.threshold * 100).toFixed(0)}%)`,
        threshold: pythonResult.threshold,
        processing_time_ms: pythonResult.processing_time_ms,
        guest: {
          name: booking.guest.name,
          document: booking.guest.document,
        },
        reservation: {
          id: booking.id,
          roomNumber: booking.room.number,
        },
      };
      
    } catch (error) {
      this.logger.error(`❌ Erro na validação facial: ${error.message}`, error.stack);
      
      // Se for erro do Python Service
      if (error.response?.data) {
        const pythonError = error.response.data;
        this.logger.error(`Python Service error: ${JSON.stringify(pythonError)}`);
        
        return {
          success: false,
          match: false,
          message: pythonError.message || 'Erro no serviço de reconhecimento facial',
          error: pythonError.error || 'FacialServiceError',
        };
      }
      
      // Se for erro de HTTP Exception já lançado
      if (error instanceof HttpException) {
        throw error;
      }
      
      // Se for erro de conexão com Python Service
      if (error.code === 'ECONNREFUSED') {
        throw new HttpException(
          {
            success: false,
            match: false,
            error: 'ServiceUnavailable',
            message: 'Serviço de reconhecimento facial está indisponível. Por favor, tente novamente ou procure a recepção.',
          },
          HttpStatus.SERVICE_UNAVAILABLE
        );
      }
      
      // Erro genérico
      throw new HttpException(
        {
          success: false,
          match: false,
          error: 'FacialValidationError',
          message: 'Erro ao validar reconhecimento facial. Por favor, tente novamente.',
          details: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}

