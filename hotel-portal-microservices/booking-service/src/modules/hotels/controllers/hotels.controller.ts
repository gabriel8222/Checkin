import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { HotelsService } from '../services/hotels.service';

@Controller('hotels')
export class HotelsController {
  constructor(private readonly hotelsService: HotelsService) {}

  @Post()
  createHotel(@Body() createHotelDto: any) {
    return this.hotelsService.createHotel(createHotelDto);
  }

  @Get()
  findAllHotels(@Query() filters: any) {
    return this.hotelsService.findAllHotels(filters);
  }

  @Get(':id')
  findHotelById(@Param('id') id: string) {
    return this.hotelsService.findHotelById(id);
  }

  @Patch(':id')
  updateHotel(@Param('id') id: string, @Body() updateHotelDto: any) {
    return this.hotelsService.updateHotel(id, updateHotelDto);
  }

  @Delete(':id')
  removeHotel(@Param('id') id: string) {
    return this.hotelsService.removeHotel(id);
  }

  @Get(':id/rooms')
  findAllRooms(@Param('id') hotelId: string, @Query() filters: any) {
    return this.hotelsService.findAllRooms(hotelId, filters);
  }

  @Post(':id/rooms')
  createRoom(@Param('id') hotelId: string, @Body() createRoomDto: any) {
    return this.hotelsService.createRoom({ ...createRoomDto, hotelId });
  }

  @Get(':id/availability')
  getAvailableRooms(
    @Param('id') hotelId: string,
    @Query('checkIn') checkIn: string,
    @Query('checkOut') checkOut: string,
    @Query() filters: any,
  ) {
    return this.hotelsService.getAvailableRooms(
      hotelId,
      new Date(checkIn),
      new Date(checkOut),
      filters,
    );
  }

  @Get(':id/stats')
  getHotelStats(@Param('id') hotelId: string) {
    return this.hotelsService.getHotelStats(hotelId);
  }
}



