import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateDocumentDto } from '../dto/create-document.dto';
import { UpdateDocumentDto } from '../dto/update-document.dto';
import { GuestDocumentEntity } from '../entities/guest-document.entity';
import { DocumentType } from '@prisma/client';

@Injectable()
export class DocumentsService {
  private readonly logger = new Logger(DocumentsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createDocumentDto: CreateDocumentDto) {
    try {
      const document = await this.prisma.guestDocument.create({
        data: createDocumentDto,
        include: {
          guest: true,
        },
      });

      this.logger.log(`Document created: ${document.id}`);
      return new GuestDocumentEntity(document);
    } catch (error) {
      this.logger.error(`Failed to create document: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findByGuestId(guestId: string) {
    try {
      const documents = await this.prisma.guestDocument.findMany({
        where: { guestId },
        include: {
          guest: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      return documents.map((document: any) => new GuestDocumentEntity(document));
    } catch (error) {
      this.logger.error(`Failed to find documents: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findByType(guestId: string, type: DocumentType) {
    try {
      const documents = await this.prisma.guestDocument.findMany({
        where: { 
          guestId,
          type,
        },
        include: {
          guest: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      return documents.map((document: any) => new GuestDocumentEntity(document));
    } catch (error) {
      this.logger.error(`Failed to find documents by type: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findOne(id: string) {
    try {
      const document = await this.prisma.guestDocument.findUnique({
        where: { id },
        include: {
          guest: true,
        },
      });

      if (!document) {
        throw new NotFoundException(`Document with ID ${id} not found`);
      }

      return new GuestDocumentEntity(document);
    } catch (error) {
      this.logger.error(`Failed to find document: ${error.message}`, error.stack);
      throw error;
    }
  }

  async update(id: string, updateDocumentDto: UpdateDocumentDto) {
    try {
      const document = await this.prisma.guestDocument.update({
        where: { id },
        data: updateDocumentDto,
        include: {
          guest: true,
        },
      });

      this.logger.log(`Document updated: ${document.id}`);
      return new GuestDocumentEntity(document);
    } catch (error) {
      this.logger.error(`Failed to update document: ${error.message}`, error.stack);
      throw error;
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.guestDocument.delete({
        where: { id },
      });

      this.logger.log(`Document deleted: ${id}`);
      return { message: 'Document deleted successfully' };
    } catch (error) {
      this.logger.error(`Failed to delete document: ${error.message}`, error.stack);
      throw error;
    }
  }

  async verify(id: string) {
    try {
      const document = await this.prisma.guestDocument.update({
        where: { id },
        data: {
          isVerified: true,
          verifiedAt: new Date(),
        },
        include: {
          guest: true,
        },
      });

      this.logger.log(`Document verified: ${document.id}`);
      return new GuestDocumentEntity(document);
    } catch (error) {
      this.logger.error(`Failed to verify document: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findByNumber(type: DocumentType, number: string) {
    try {
      const document = await this.prisma.guestDocument.findFirst({
        where: {
          type,
          number,
        },
        include: {
          guest: true,
        },
      });

      return document ? new GuestDocumentEntity(document) : null;
    } catch (error) {
      this.logger.error(`Failed to find document by number: ${error.message}`, error.stack);
      throw error;
    }
  }

  async getVerificationStats(guestId: string) {
    try {
      const [total, verified, pending] = await Promise.all([
        this.prisma.guestDocument.count({
          where: { guestId },
        }),
        this.prisma.guestDocument.count({
          where: { 
            guestId,
            isVerified: true,
          },
        }),
        this.prisma.guestDocument.count({
          where: { 
            guestId,
            isVerified: false,
          },
        }),
      ]);

      return {
        total,
        verified,
        pending,
        verificationRate: total > 0 ? (verified / total) * 100 : 0,
      };
    } catch (error) {
      this.logger.error(`Failed to get verification stats: ${error.message}`, error.stack);
      throw error;
    }
  }
}
