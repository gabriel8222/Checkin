import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { FNRHService } from '../services/fnrh.service';

@Controller('fnrh')
export class FNRHController {
  constructor(private readonly fnrhService: FNRHService) {}

  @Post()
  create(@Body() createFNRHDto: any) {
    return this.fnrhService.create(createFNRHDto);
  }

  @Get()
  findAll(@Query() filters: any) {
    return this.fnrhService.findAll(filters);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.fnrhService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateFNRHDto: any) {
    return this.fnrhService.update(id, updateFNRHDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.fnrhService.remove(id);
  }
}



