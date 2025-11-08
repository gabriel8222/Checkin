import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';
import { MessageType, Channel } from '@prisma/client';

@Injectable()
export class MessagesService {
  private readonly logger = new Logger(MessagesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createMessageDto: CreateMessageDto) {
    try {
      const message = await this.prisma.message.create({
        data: {
          ticketId: createMessageDto.ticketId,
          senderId: createMessageDto.senderId,
          senderType: createMessageDto.senderType,
          content: createMessageDto.content,
          messageType: createMessageDto.messageType || MessageType.TEXT,
          channel: createMessageDto.channel || Channel.PORTAL,
          metadata: createMessageDto.metadata || {},
        },
        include: {
          ticket: true,
          attachments: true,
        },
      });

      // Update ticket's last message timestamp
      await this.prisma.ticket.update({
        where: { id: createMessageDto.ticketId },
        data: { updatedAt: new Date() },
      });

      this.logger.log(`Message created: ${message.id}`);
      return message;
    } catch (error) {
      this.logger.error(`Error creating message: ${error.message}`);
      throw error;
    }
  }

  async findAll(filters?: {
    ticketId?: string;
    senderId?: string;
    senderType?: string;
    messageType?: MessageType;
    channel?: Channel;
    isRead?: boolean;
    limit?: number;
    offset?: number;
  }) {
    const where: any = {};

    if (filters?.ticketId) {
      where.ticketId = filters.ticketId;
    }
    if (filters?.senderId) {
      where.senderId = filters.senderId;
    }
    if (filters?.senderType) {
      where.senderType = filters.senderType;
    }
    if (filters?.messageType) {
      where.messageType = filters.messageType;
    }
    if (filters?.channel) {
      where.channel = filters.channel;
    }
    if (filters?.isRead !== undefined) {
      where.isRead = filters.isRead;
    }

    const messages = await this.prisma.message.findMany({
      where,
      include: {
        ticket: {
          select: {
            id: true,
            subject: true,
            status: true,
          },
        },
        attachments: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: filters?.limit || 50,
      skip: filters?.offset || 0,
    });

    return messages;
  }

  async findByTicketId(ticketId: string, limit?: number, offset?: number) {
    return this.prisma.message.findMany({
      where: { ticketId },
      include: {
        attachments: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
      take: limit || 100,
      skip: offset || 0,
    });
  }

  async findById(id: string) {
    return this.prisma.message.findUnique({
      where: { id },
      include: {
        ticket: true,
        attachments: true,
      },
    });
  }

  async update(id: string, updateMessageDto: UpdateMessageDto) {
    try {
      const message = await this.prisma.message.update({
        where: { id },
        data: {
          content: updateMessageDto.content,
          messageType: updateMessageDto.messageType,
          channel: updateMessageDto.channel,
          metadata: updateMessageDto.metadata,
        },
        include: {
          ticket: true,
          attachments: true,
        },
      });

      this.logger.log(`Message updated: ${message.id}`);
      return message;
    } catch (error) {
      this.logger.error(`Error updating message: ${error.message}`);
      throw error;
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.message.delete({
        where: { id },
      });

      this.logger.log(`Message deleted: ${id}`);
      return { message: 'Message deleted successfully' };
    } catch (error) {
      this.logger.error(`Error deleting message: ${error.message}`);
      throw error;
    }
  }

  async markAsRead(id: string) {
    return this.prisma.message.update({
      where: { id },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
  }

  async markAsUnread(id: string) {
    return this.prisma.message.update({
      where: { id },
      data: {
        isRead: false,
        readAt: null,
      },
    });
  }

  async markTicketMessagesAsRead(ticketId: string, userId: string) {
    return this.prisma.message.updateMany({
      where: {
        ticketId,
        senderId: { not: userId }, // Don't mark own messages as read
        isRead: false,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
  }

  async getUnreadMessagesCount(userId: string, ticketId?: string) {
    const where: any = {
      senderId: { not: userId },
      isRead: false,
    };

    if (ticketId) {
      where.ticketId = ticketId;
    }

    return this.prisma.message.count({ where });
  }

  async getMessageStats(hotelId?: string) {
    const where: any = {};
    if (hotelId) {
      where.ticket = {
        hotelId,
      };
    }

    const [total, read, unread] = await Promise.all([
      this.prisma.message.count({ where }),
      this.prisma.message.count({ where: { ...where, isRead: true } }),
      this.prisma.message.count({ where: { ...where, isRead: false } }),
    ]);

    const byChannel = await this.prisma.message.groupBy({
      by: ['channel'],
      where,
      _count: {
        channel: true,
      },
    });

    const byType = await this.prisma.message.groupBy({
      by: ['messageType'],
      where,
      _count: {
        messageType: true,
      },
    });

    const bySenderType = await this.prisma.message.groupBy({
      by: ['senderType'],
      where,
      _count: {
        senderType: true,
      },
    });

    return {
      total,
      read,
      unread,
      byChannel: byChannel.map(item => ({
        channel: item.channel,
        count: item._count.channel,
      })),
      byType: byType.map(item => ({
        messageType: item.messageType,
        count: item._count.messageType,
      })),
      bySenderType: bySenderType.map(item => ({
        senderType: item.senderType,
        count: item._count.senderType,
      })),
    };
  }

  async getRecentMessages(limit: number = 20) {
    return this.prisma.message.findMany({
      include: {
        ticket: {
          select: {
            id: true,
            subject: true,
            hotelId: true,
            guestId: true,
          },
        },
        attachments: {
          take: 1,
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
    });
  }

  async searchMessages(query: string, filters?: {
    ticketId?: string;
    senderId?: string;
    limit?: number;
    offset?: number;
  }) {
    const where: any = {
      content: {
        contains: query,
        mode: 'insensitive',
      },
    };

    if (filters?.ticketId) {
      where.ticketId = filters.ticketId;
    }
    if (filters?.senderId) {
      where.senderId = filters.senderId;
    }

    return this.prisma.message.findMany({
      where,
      include: {
        ticket: {
          select: {
            id: true,
            subject: true,
          },
        },
        attachments: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: filters?.limit || 50,
      skip: filters?.offset || 0,
    });
  }
}



