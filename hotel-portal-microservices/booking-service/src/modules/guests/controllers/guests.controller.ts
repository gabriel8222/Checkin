import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { GuestsService } from '../services/guests.service';
import { CreateGuestDto } from '../dto/create-guest.dto';
import { UpdateGuestDto } from '../dto/update-guest.dto';

@Controller('guests')
export class GuestsController {
  constructor(private readonly guestsService: GuestsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createGuestDto: CreateGuestDto) {
    return this.guestsService.create(createGuestDto);
  }

  @Get()
  findAll(
    @Query('name') name?: string,
    @Query('email') email?: string,
    @Query('document') document?: string,
    @Query('isActive') isActive?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.guestsService.findAll({
      name,
      email,
      document,
      isActive: isActive ? isActive === 'true' : undefined,
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
    });
  }

  @Get('stats')
  getStats() {
    return this.guestsService.getGuestStats();
  }

  @Get('search')
  @HttpCode(HttpStatus.OK)
  searchGuests(
    @Query('q') query: string,
    @Query('limit') limit?: string,
  ) {
    // Endpoint público para permitir busca por CPF do totem
    return this.guestsService.searchGuests(query, limit ? parseInt(limit) : 20);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.guestsService.findById(id);
  }

  @Get(':id/bookings')
  getGuestBookings(
    @Param('id') id: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.guestsService.getGuestBookings(
      id,
      limit ? parseInt(limit) : undefined,
      offset ? parseInt(offset) : undefined,
    );
  }

  @Get(':id/consumptions')
  getGuestConsumptions(
    @Param('id') id: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.guestsService.getGuestConsumptions(
      id,
      limit ? parseInt(limit) : undefined,
      offset ? parseInt(offset) : undefined,
    );
  }

  @Get('document/:document')
  findByDocument(@Param('document') document: string) {
    return this.guestsService.findByDocument(document);
  }

  @Get('email/:email')
  findByEmail(@Param('email') email: string) {
    return this.guestsService.findByEmail(email);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateGuestDto: UpdateGuestDto) {
    return this.guestsService.update(id, updateGuestDto);
  }

  @Patch(':id/activate')
  activate(@Param('id') id: string) {
    return this.guestsService.activate(id);
  }

  @Patch(':id/deactivate')
  deactivate(@Param('id') id: string) {
    return this.guestsService.deactivate(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.guestsService.remove(id);
  }
}



