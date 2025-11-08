import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { BookingsService } from '../services/bookings.service';
import { CreateBookingDto } from '../dto/create-booking.dto';
import { UpdateBookingStatusDto } from '../dto/update-booking-status.dto';
import { ApproveBookingDto } from '../dto/approve-booking.dto';
import { RejectBookingDto } from '../dto/reject-booking.dto';
import { AssignRoomDto } from '../dto/assign-room.dto';
import { FacialRecognitionDto } from '../dto/facial-recognition.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';

@ApiTags('bookings')
@Controller('bookings')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class BookingsController {
  private readonly logger = new Logger(BookingsController.name);

  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @ApiOperation({ 
    summary: 'Create a new booking',
    description: 'Creates a new hotel booking with the provided information'
  })
  @ApiResponse({
    status: 201,
    description: 'Booking created successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  @ApiResponse({ status: 404, description: 'Hotel, room, or guest not found' })
  @ApiResponse({ status: 409, description: 'Room not available for selected dates' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async create(@Body() createBookingDto: CreateBookingDto, @Request() req: any, @CurrentUser() user: any) {
    const idempotencyKey = req.headers['x-idempotency-key'];
    this.logger.log(`Booking creation attempt by user: ${user.email}`);
    return this.bookingsService.create(createBookingDto, idempotencyKey);
  }

  @Get()
  @ApiOperation({ 
    summary: 'Get all bookings',
    description: 'Retrieves a list of bookings with optional filters'
  })
  @ApiQuery({ name: 'hotelId', required: false, description: 'Filter by hotel ID' })
  @ApiQuery({ name: 'guestId', required: false, description: 'Filter by guest ID' })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by booking status' })
  @ApiQuery({ name: 'checkInFrom', required: false, description: 'Filter by check-in date from' })
  @ApiQuery({ name: 'checkInTo', required: false, description: 'Filter by check-in date to' })
  @ApiResponse({
    status: 200,
    description: 'List of bookings retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async findAll(
    @Query('hotelId') hotelId?: string,
    @Query('guestId') guestId?: string,
    @Query('status') status?: string,
    @Query('checkInFrom') checkInFrom?: string,
    @Query('checkInTo') checkInTo?: string,
    @CurrentUser() user?: any,
  ) {
    this.logger.log(`Bookings list requested by user: ${user?.email}`);
    
    const filters: any = {};
    if (hotelId) filters.hotelId = hotelId;
    if (guestId) filters.guestId = guestId;
    if (status) filters.status = status;
    if (checkInFrom) filters.checkInFrom = new Date(checkInFrom);
    if (checkInTo) filters.checkInTo = new Date(checkInTo);

    return this.bookingsService.findAll(filters);
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Get booking by ID',
    description: 'Retrieves a specific booking by its ID'
  })
  @ApiResponse({
    status: 200,
    description: 'Booking retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async findOne(@Param('id') id: string, @CurrentUser() user: any) {
    this.logger.log(`Booking details requested for ID: ${id} by user: ${user.email}`);
    return this.bookingsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ 
    summary: 'Update booking',
    description: 'Updates a booking with new data'
  })
  @ApiResponse({
    status: 200,
    description: 'Booking updated successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid data' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async update(
    @Param('id') id: string,
    @Body() updateBookingDto: any,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Booking update attempt for ID: ${id} by user: ${user?.email || 'unknown'}`);
    return this.bookingsService.update(id, updateBookingDto);
  }

  @Patch(':id/status')
  @ApiOperation({ 
    summary: 'Update booking status',
    description: 'Updates the status of a booking'
  })
  @ApiResponse({
    status: 200,
    description: 'Booking status updated successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid status transition' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async updateStatus(
    @Param('id') id: string,
    @Body() updateStatusDto: UpdateBookingStatusDto,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Booking status update attempt for ID: ${id} by user: ${user.email}`);
    return this.bookingsService.updateStatus(id, updateStatusDto);
  }

  @Patch(':id/approve')
  @ApiOperation({ 
    summary: 'Approve booking',
    description: 'Approves a pending booking'
  })
  @ApiResponse({
    status: 200,
    description: 'Booking approved successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Booking cannot be approved' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async approve(
    @Param('id') id: string,
    @Body() approveDto: ApproveBookingDto,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Booking approval attempt for ID: ${id} by user: ${user.email}`);
    return this.bookingsService.approve(id, approveDto);
  }

  @Patch(':id/reject')
  @ApiOperation({ 
    summary: 'Reject booking',
    description: 'Rejects a pending booking'
  })
  @ApiResponse({
    status: 200,
    description: 'Booking rejected successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Booking cannot be rejected' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async reject(
    @Param('id') id: string,
    @Body() rejectDto: RejectBookingDto,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Booking rejection attempt for ID: ${id} by user: ${user.email}`);
    return this.bookingsService.reject(id, rejectDto);
  }

  @Post(':id/facial-recognition')
  @ApiOperation({ 
    summary: 'Facial recognition for check-in/out',
    description: 'Processes facial recognition for check-in or check-out'
  })
  @ApiResponse({
    status: 200,
    description: 'Facial recognition processed successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid facial recognition data' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async facialRecognition(
    @Param('id') id: string,
    @Body() facialRecognitionDto: FacialRecognitionDto,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Facial recognition attempt for booking ID: ${id} by user: ${user.email}`);
    return this.bookingsService.processFacialRecognition(id, facialRecognitionDto);
  }

  @Get('pending-approvals')
  @ApiOperation({ 
    summary: 'Get pending approvals',
    description: 'Retrieves all bookings pending approval'
  })
  @ApiResponse({
    status: 200,
    description: 'Pending approvals retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async getPendingApprovals(@CurrentUser() user: any) {
    this.logger.log(`Pending approvals requested by user: ${user.email}`);
    return this.bookingsService.getPendingApprovals();
  }

  @Post(':id/checkin')
  @ApiOperation({ 
    summary: 'Process check-in',
    description: 'Processes check-in for a booking with optional key code'
  })
  @ApiResponse({
    status: 200,
    description: 'Check-in processed successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Check-in not allowed' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async processCheckIn(
    @Param('id') id: string,
    @Body() body: { keyCode?: string },
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Check-in attempt for booking ID: ${id} by user: ${user.email}`);
    return this.bookingsService.processCheckIn(id, body.keyCode);
  }

  @Post(':id/checkout')
  @ApiOperation({ 
    summary: 'Process check-out',
    description: 'Processes check-out for a booking'
  })
  @ApiResponse({
    status: 200,
    description: 'Check-out processed successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Check-out not allowed' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async processCheckOut(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Check-out attempt for booking ID: ${id} by user: ${user.email}`);
    return this.bookingsService.processCheckOut(id);
  }

  @Post(':id/assign-key')
  @ApiOperation({ 
    summary: 'Assign key code',
    description: 'Assigns a key code to a booking'
  })
  @ApiResponse({
    status: 200,
    description: 'Key code assigned successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid key code' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async assignKeyCode(
    @Param('id') id: string,
    @Body() body: { keyCode: string },
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Key code assignment attempt for booking ID: ${id} by user: ${user.email}`);
    return this.bookingsService.assignKeyCode(id, body.keyCode, user.id);
  }

  @Delete(':id')
  @ApiOperation({ 
    summary: 'Delete booking',
    description: 'Deletes a booking by ID'
  })
  @ApiResponse({
    status: 200,
    description: 'Booking deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid token' })
  async remove(@Param('id') id: string, @CurrentUser() user: any) {
    this.logger.log(`Booking deletion attempt for ID: ${id} by user: ${user.email}`);
    return this.bookingsService.remove(id);
  }
}