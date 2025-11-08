import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseInterceptors,
  ClassSerializerInterceptor,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { DocumentsService } from '../services/documents.service';
import { CreateDocumentDto } from '../dto/create-document.dto';
import { UpdateDocumentDto } from '../dto/update-document.dto';
import { GuestDocumentEntity } from '../entities/guest-document.entity';
import { DocumentType } from '@prisma/client';

@ApiTags('documents')
@Controller('documents')
@UseInterceptors(ClassSerializerInterceptor)
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new guest document' })
  @ApiResponse({
    status: 201,
    description: 'Document created successfully',
    type: GuestDocumentEntity,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async create(@Body() createDocumentDto: CreateDocumentDto): Promise<GuestDocumentEntity> {
    return this.documentsService.create(createDocumentDto);
  }

  @Get('guest/:guestId')
  @ApiOperation({ summary: 'Get all documents for a guest' })
  @ApiParam({ name: 'guestId', description: 'Guest ID' })
  @ApiResponse({
    status: 200,
    description: 'Documents retrieved successfully',
    type: [GuestDocumentEntity],
  })
  async findByGuestId(@Param('guestId') guestId: string): Promise<GuestDocumentEntity[]> {
    return this.documentsService.findByGuestId(guestId);
  }

  @Get('guest/:guestId/type/:type')
  @ApiOperation({ summary: 'Get documents by type for a guest' })
  @ApiParam({ name: 'guestId', description: 'Guest ID' })
  @ApiParam({ name: 'type', description: 'Document type', enum: DocumentType })
  @ApiResponse({
    status: 200,
    description: 'Documents retrieved successfully',
    type: [GuestDocumentEntity],
  })
  async findByType(
    @Param('guestId') guestId: string,
    @Param('type') type: DocumentType,
  ): Promise<GuestDocumentEntity[]> {
    return this.documentsService.findByType(guestId, type);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a document by ID' })
  @ApiParam({ name: 'id', description: 'Document ID' })
  @ApiResponse({
    status: 200,
    description: 'Document retrieved successfully',
    type: GuestDocumentEntity,
  })
  @ApiResponse({ status: 404, description: 'Document not found' })
  async findOne(@Param('id') id: string): Promise<GuestDocumentEntity> {
    return this.documentsService.findOne(id);
  }

  @Get('search/number')
  @ApiOperation({ summary: 'Find document by type and number' })
  @ApiQuery({ name: 'type', description: 'Document type', enum: DocumentType })
  @ApiQuery({ name: 'number', description: 'Document number' })
  @ApiResponse({
    status: 200,
    description: 'Document found successfully',
    type: GuestDocumentEntity,
  })
  async findByNumber(
    @Query('type') type: DocumentType,
    @Query('number') number: string,
  ): Promise<GuestDocumentEntity | null> {
    return this.documentsService.findByNumber(type, number);
  }

  @Get('guest/:guestId/stats')
  @ApiOperation({ summary: 'Get document verification stats for a guest' })
  @ApiParam({ name: 'guestId', description: 'Guest ID' })
  @ApiResponse({
    status: 200,
    description: 'Stats retrieved successfully',
  })
  async getVerificationStats(@Param('guestId') guestId: string) {
    return this.documentsService.getVerificationStats(guestId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a document' })
  @ApiParam({ name: 'id', description: 'Document ID' })
  @ApiResponse({
    status: 200,
    description: 'Document updated successfully',
    type: GuestDocumentEntity,
  })
  @ApiResponse({ status: 404, description: 'Document not found' })
  async update(
    @Param('id') id: string,
    @Body() updateDocumentDto: UpdateDocumentDto,
  ): Promise<GuestDocumentEntity> {
    return this.documentsService.update(id, updateDocumentDto);
  }

  @Patch(':id/verify')
  @ApiOperation({ summary: 'Verify a document' })
  @ApiParam({ name: 'id', description: 'Document ID' })
  @ApiResponse({
    status: 200,
    description: 'Document verified successfully',
    type: GuestDocumentEntity,
  })
  @ApiResponse({ status: 404, description: 'Document not found' })
  async verify(@Param('id') id: string): Promise<GuestDocumentEntity> {
    return this.documentsService.verify(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a document' })
  @ApiParam({ name: 'id', description: 'Document ID' })
  @ApiResponse({
    status: 200,
    description: 'Document deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Document not found' })
  async remove(@Param('id') id: string) {
    return this.documentsService.remove(id);
  }
}



