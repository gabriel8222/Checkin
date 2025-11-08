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
import { ChannelsService } from './channels.service';
import { CreateChannelDto } from './dto/create-channel.dto';
import { UpdateChannelDto } from './dto/update-channel.dto';

@Controller('channels')
export class ChannelsController {
  constructor(private readonly channelsService: ChannelsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createChannelDto: CreateChannelDto) {
    return this.channelsService.create(createChannelDto);
  }

  @Get()
  findAll(
    @Query('isActive') isActive?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.channelsService.findAll({
      isActive: isActive ? isActive === 'true' : undefined,
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
    });
  }

  @Get('active')
  findActiveChannels() {
    return this.channelsService.findActiveChannels();
  }

  @Get('stats')
  getStats() {
    return this.channelsService.getChannelStats();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.channelsService.findById(id);
  }

  @Get(':id/config')
  getConfig(@Param('id') id: string) {
    return this.channelsService.getChannelConfig(id);
  }

  @Get(':id/usage')
  getUsage(
    @Param('id') id: string,
    @Query('period') period?: string,
  ) {
    return this.channelsService.getChannelUsage(id, period);
  }

  @Post(':id/test')
  testChannel(@Param('id') id: string, @Body() testData?: any) {
    return this.channelsService.testChannel(id, testData);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateChannelDto: UpdateChannelDto) {
    return this.channelsService.update(id, updateChannelDto);
  }

  @Patch(':id/config')
  updateConfig(
    @Param('id') id: string,
    @Body('config') config: Record<string, any>,
  ) {
    return this.channelsService.updateChannelConfig(id, config);
  }

  @Patch(':id/activate')
  activate(@Param('id') id: string) {
    return this.channelsService.activate(id);
  }

  @Patch(':id/deactivate')
  deactivate(@Param('id') id: string) {
    return this.channelsService.deactivate(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.channelsService.remove(id);
  }
}



