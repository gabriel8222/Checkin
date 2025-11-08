import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  HttpStatus,
  HttpException,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { BookingsService } from '../bookings/services/bookings.service';
import { GuestsService } from '../guests/services/guests.service';

/**
 * Totem Controller
 * Endpoints PÚBLICOS (sem autenticação) para uso do totem
 */
@ApiTags('totem')
@Controller('totem')
export class TotemController {
  private readonly logger = new Logger(TotemController.name);

  constructor(
    private readonly bookingsService: BookingsService,
    private readonly guestsService: GuestsService,
  ) {}

  /**
   * Busca reserva por ID ou CPF
   * Endpoint PÚBLICO para o totem
   */
  @Post('booking/lookup')
  @ApiOperation({
    summary: 'Lookup booking by ID or CPF',
    description: 'Public endpoint for totem to search bookings by reservation code or guest CPF',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Booking found successfully',
  })
  async lookupBooking(@Body() body: { reservationCode: string; cpf?: string }) {
    try {
      const { reservationCode, cpf } = body;
      
      this.logger.log(`Totem booking lookup - Code: ${reservationCode}, CPF: ${cpf || 'N/A'}`);

      // Remover formatação
      const cleanCode = reservationCode.replace(/[.-\s]/g, '');
      
      // Verificar se é CPF (11 dígitos)
      const isCPF = /^\d{11}$/.test(cleanCode);
      
      if (isCPF) {
        // Buscar por CPF
        this.logger.log(`Searching by CPF: ${cleanCode}`);
        
        // Buscar hóspede
        const guests = await this.guestsService.searchGuests(cleanCode, 1);
        
        if (!guests || guests.length === 0) {
          throw new HttpException(
            'CPF não encontrado no sistema',
            HttpStatus.NOT_FOUND,
          );
        }
        
        const guest = guests[0];
        this.logger.log(`Guest found: ${guest.name} (${guest.id})`);
        
        // Buscar reservas confirmadas
        const bookings = await this.bookingsService.findAll({
          guestId: guest.id,
          status: 'confirmed',
        });
        
        if (!bookings || bookings.length === 0) {
          throw new HttpException(
            'Nenhuma reserva confirmada encontrada para este CPF',
            HttpStatus.NOT_FOUND,
          );
        }
        
        // Retornar primeira reserva
        const booking = bookings[0];
        this.logger.log(`Booking found by CPF: ${booking.id}`);
        
        return {
          success: true,
          data: booking,
          message: 'Reserva encontrada',
        };
      } else {
        // Buscar por ID da reserva
        this.logger.log(`Searching by booking ID: ${reservationCode}`);
        
        const booking = await this.bookingsService.findOne(reservationCode);
        
        if (!booking) {
          throw new HttpException(
            'Reserva não encontrada',
            HttpStatus.NOT_FOUND,
          );
        }
        
        this.logger.log(`Booking found by ID: ${booking.id}`);
        
        return {
          success: true,
          data: booking,
          message: 'Reserva encontrada',
        };
      }
    } catch (error) {
      this.logger.error(`Booking lookup failed: ${error.message}`, error.stack);
      
      if (error instanceof HttpException) {
        throw error;
      }
      
      throw new HttpException(
        {
          success: false,
          error: 'BookingNotFound',
          message: 'Reserva não encontrada. Verifique o código.',
        },
        HttpStatus.NOT_FOUND,
      );
    }
  }

  /**
   * Busca hóspede por ID
   * Endpoint PÚBLICO para o totem
   */
  @Get('guests/:id')
  @ApiOperation({
    summary: 'Get guest by ID',
    description: 'Public endpoint for totem to get guest details',
  })
  @ApiParam({ name: 'id', description: 'Guest ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Guest found successfully',
  })
  async getGuest(@Param('id') id: string) {
    try {
      this.logger.log(`Totem fetching guest: ${id}`);
      
      const guest = await this.guestsService.findById(id);
      
      return {
        success: true,
        data: guest,
        message: 'Hóspede encontrado',
      };
    } catch (error) {
      this.logger.error(`Guest fetch failed: ${error.message}`, error.stack);
      throw new HttpException(
        'Hóspede não encontrado',
        HttpStatus.NOT_FOUND,
      );
    }
  }

  /**
   * Busca reserva por ID
   * Endpoint PÚBLICO para o totem
   */
  @Get('bookings/:id')
  @ApiOperation({
    summary: 'Get booking by ID',
    description: 'Public endpoint for totem to get booking details',
  })
  @ApiParam({ name: 'id', description: 'Booking ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Booking found successfully',
  })
  async getBooking(@Param('id') id: string) {
    try {
      this.logger.log(`Totem fetching booking: ${id}`);
      
      const booking = await this.bookingsService.findOne(id);
      
      return {
        success: true,
        data: booking,
        message: 'Reserva encontrada',
      };
    } catch (error) {
      this.logger.error(`Booking fetch failed: ${error.message}`, error.stack);
      throw new HttpException(
        'Reserva não encontrada',
        HttpStatus.NOT_FOUND,
      );
    }
  }
}
