import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { ConsumptionsService } from '../services/consumptions.service';

@Controller('consumptions')
export class ConsumptionsController {
  constructor(private readonly consumptionsService: ConsumptionsService) {}

  @Post()
  create(@Body() createConsumptionDto: any) {
    return this.consumptionsService.create(createConsumptionDto);
  }

  @Get()
  findAll(@Query() filters: any) {
    return this.consumptionsService.findAll(filters);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.consumptionsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateConsumptionDto: any) {
    return this.consumptionsService.update(id, updateConsumptionDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.consumptionsService.remove(id);
  }
}



