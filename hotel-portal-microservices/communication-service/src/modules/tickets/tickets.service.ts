import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { TicketStatus, TicketPriority } from '@prisma/client';

@Injectable()
export class TicketsService {
  private readonly logger = new Logger(TicketsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createTicketDto: CreateTicketDto) {
    try {
      const ticket = await this.prisma.ticket.create({
        data: {
          hotelId: createTicketDto.hotelId,
          guestId: createTicketDto.guestId,
          bookingId: createTicketDto.bookingId,
          subject: createTicketDto.subject,
          description: createTicketDto.description,
          category: createTicketDto.category,
          priority: createTicketDto.priority || TicketPriority.MEDIUM,
          tags: createTicketDto.tags || [],
          metadata: createTicketDto.metadata || {},
          idempotencyKey: createTicketDto.idempotencyKey,
        },
        include: {
          messages: {
            orderBy: { createdAt: 'asc' },
            take: 10,
          },
          attachments: true,
          ticketHistory: {
            orderBy: { performedAt: 'desc' },
            take: 5,
          },
        },
      });

      // Log ticket creation
      await this.logTicketAction(ticket.id, 'created', null, null, createTicketDto.guestId);

      this.logger.log(`Ticket created: ${ticket.id}`);
      return ticket;
    } catch (error) {
      this.logger.error(`Error creating ticket: ${error.message}`);
      throw error;
    }
  }

  async findAll(filters?: {
    hotelId?: string;
    guestId?: string;
    category?: string;
    status?: TicketStatus;
    priority?: TicketPriority;
    assignedTo?: string;
    limit?: number;
    offset?: number;
  }) {
    const where: any = {};

    if (filters?.hotelId) {
      where.hotelId = filters.hotelId;
    }
    if (filters?.guestId) {
      where.guestId = filters.guestId;
    }
    if (filters?.category) {
      where.category = filters.category;
    }
    if (filters?.status) {
      where.status = filters.status;
    }
    if (filters?.priority) {
      where.priority = filters.priority;
    }
    if (filters?.assignedTo) {
      where.assignedTo = filters.assignedTo;
    }

    const tickets = await this.prisma.ticket.findMany({
      where,
      include: {
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
        _count: {
          select: {
            messages: true,
            attachments: true,
          },
        },
      },
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'desc' },
      ],
      take: filters?.limit || 50,
      skip: filters?.offset || 0,
    });

    return tickets;
  }

  async findById(id: string) {
    return this.prisma.ticket.findUnique({
      where: { id },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
        attachments: true,
        ticketHistory: {
          orderBy: { performedAt: 'desc' },
        },
      },
    });
  }

  async update(id: string, updateTicketDto: UpdateTicketDto, userId: string) {
    try {
      const oldTicket = await this.findById(id);
      if (!oldTicket) {
        throw new Error(`Ticket not found: ${id}`);
      }

      const ticket = await this.prisma.ticket.update({
        where: { id },
        data: {
          subject: updateTicketDto.subject,
          description: updateTicketDto.description,
          category: updateTicketDto.category,
          priority: updateTicketDto.priority,
          status: updateTicketDto.status,
          assignedTo: updateTicketDto.assignedTo,
          tags: updateTicketDto.tags,
          metadata: updateTicketDto.metadata,
          assignedAt: updateTicketDto.assignedTo ? new Date() : undefined,
          resolvedAt: updateTicketDto.status === TicketStatus.RESOLVED ? new Date() : undefined,
          closedAt: updateTicketDto.status === TicketStatus.CLOSED ? new Date() : undefined,
        },
        include: {
          messages: {
            orderBy: { createdAt: 'asc' },
            take: 10,
          },
          attachments: true,
          ticketHistory: {
            orderBy: { performedAt: 'desc' },
            take: 5,
          },
        },
      });

      // Log changes
      if (oldTicket.status !== ticket.status) {
        await this.logTicketAction(id, 'status_changed', oldTicket.status, ticket.status, userId);
      }
      if (oldTicket.priority !== ticket.priority) {
        await this.logTicketAction(id, 'priority_changed', oldTicket.priority, ticket.priority, userId);
      }
      if (oldTicket.assignedTo !== ticket.assignedTo) {
        await this.logTicketAction(id, 'assigned', oldTicket.assignedTo, ticket.assignedTo, userId);
      }

      this.logger.log(`Ticket updated: ${ticket.id}`);
      return ticket;
    } catch (error) {
      this.logger.error(`Error updating ticket: ${error.message}`);
      throw error;
    }
  }

  async remove(id: string, userId: string) {
    try {
      await this.logTicketAction(id, 'deleted', null, null, userId);
      
      await this.prisma.ticket.delete({
        where: { id },
      });

      this.logger.log(`Ticket deleted: ${id}`);
      return { message: 'Ticket deleted successfully' };
    } catch (error) {
      this.logger.error(`Error deleting ticket: ${error.message}`);
      throw error;
    }
  }

  async assignTicket(id: string, assignedTo: string, userId: string) {
    return this.update(id, { assignedTo }, userId);
  }

  async changeStatus(id: string, status: TicketStatus, userId: string) {
    return this.update(id, { status }, userId);
  }

  async changePriority(id: string, priority: TicketPriority, userId: string) {
    return this.update(id, { priority }, userId);
  }

  async getTicketStats(hotelId?: string) {
    const where = hotelId ? { hotelId } : {};

    const [total, open, inProgress, resolved, closed] = await Promise.all([
      this.prisma.ticket.count({ where }),
      this.prisma.ticket.count({ where: { ...where, status: TicketStatus.OPEN } }),
      this.prisma.ticket.count({ where: { ...where, status: TicketStatus.IN_PROGRESS } }),
      this.prisma.ticket.count({ where: { ...where, status: TicketStatus.RESOLVED } }),
      this.prisma.ticket.count({ where: { ...where, status: TicketStatus.CLOSED } }),
    ]);

    const byCategory = await this.prisma.ticket.groupBy({
      by: ['category'],
      where,
      _count: {
        category: true,
      },
    });

    const byPriority = await this.prisma.ticket.groupBy({
      by: ['priority'],
      where,
      _count: {
        priority: true,
      },
    });

    return {
      total,
      open,
      inProgress,
      resolved,
      closed,
      byCategory: byCategory.map(item => ({
        category: item.category,
        count: item._count.category,
      })),
      byPriority: byPriority.map(item => ({
        priority: item.priority,
        count: item._count.priority,
      })),
      resolutionRate: total > 0 ? (((resolved + closed) / total) * 100).toFixed(2) : '0.00',
    };
  }

  async getAssignedTickets(userId: string) {
    return this.prisma.ticket.findMany({
      where: { assignedTo: userId },
      include: {
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
        _count: {
          select: {
            messages: true,
          },
        },
      },
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'desc' },
      ],
    });
  }

  private async logTicketAction(
    ticketId: string,
    action: string,
    oldValue: any,
    newValue: any,
    performedBy: string,
    notes?: string,
  ) {
    try {
      await this.prisma.ticketHistory.create({
        data: {
          ticketId,
          action,
          oldValue: oldValue ? String(oldValue) : null,
          newValue: newValue ? String(newValue) : null,
          performedBy,
          notes,
        },
      });
    } catch (error) {
      this.logger.error(`Error logging ticket action: ${error.message}`);
    }
  }
}



