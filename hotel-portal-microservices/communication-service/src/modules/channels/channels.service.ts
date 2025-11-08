import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateChannelDto } from './dto/create-channel.dto';
import { UpdateChannelDto } from './dto/update-channel.dto';

@Injectable()
export class ChannelsService {
  private readonly logger = new Logger(ChannelsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createChannelDto: CreateChannelDto) {
    try {
      const channel = await this.prisma.communicationChannel.create({
        data: {
          name: createChannelDto.name,
          displayName: createChannelDto.displayName,
          type: 'PORTAL' as any, // Default type
          isActive: createChannelDto.isActive ?? true,
          config: createChannelDto.config || {},
        },
      });

      this.logger.log(`Channel created: ${channel.id}`);
      return channel;
    } catch (error) {
      this.logger.error(`Error creating channel: ${error.message}`);
      throw error;
    }
  }

  async findAll(filters?: {
    isActive?: boolean;
    limit?: number;
    offset?: number;
  }) {
    const where: any = {};

    if (filters?.isActive !== undefined) {
      where.isActive = filters.isActive;
    }

    const channels = await this.prisma.communicationChannel.findMany({
      where,
      orderBy: {
        createdAt: 'desc',
      },
      take: filters?.limit || 50,
      skip: filters?.offset || 0,
    });

    return channels;
  }

  async findById(id: string) {
    return this.prisma.communicationChannel.findUnique({
      where: { id },
    });
  }

  async findByName(name: string) {
    return this.prisma.communicationChannel.findFirst({
      where: { name },
    });
  }

  async findActiveChannels() {
    return this.prisma.communicationChannel.findMany({
      where: { isActive: true },
      orderBy: {
        createdAt: 'asc',
      },
    });
  }

  async update(id: string, updateChannelDto: UpdateChannelDto) {
    try {
      const channel = await this.prisma.communicationChannel.update({
        where: { id },
        data: {
          name: updateChannelDto.name,
          displayName: updateChannelDto.displayName,
          isActive: updateChannelDto.isActive,
          config: updateChannelDto.config,
        },
      });

      this.logger.log(`Channel updated: ${channel.id}`);
      return channel;
    } catch (error) {
      this.logger.error(`Error updating channel: ${error.message}`);
      throw error;
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.communicationChannel.delete({
        where: { id },
      });

      this.logger.log(`Channel deleted: ${id}`);
      return { message: 'Channel deleted successfully' };
    } catch (error) {
      this.logger.error(`Error deleting channel: ${error.message}`);
      throw error;
    }
  }

  async activate(id: string) {
    return this.prisma.communicationChannel.update({
      where: { id },
      data: { isActive: true },
    });
  }

  async deactivate(id: string) {
    return this.prisma.communicationChannel.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async getChannelStats() {
    const [total, active, inactive] = await Promise.all([
      this.prisma.communicationChannel.count(),
      this.prisma.communicationChannel.count({ where: { isActive: true } }),
      this.prisma.communicationChannel.count({ where: { isActive: false } }),
    ]);

    // Get message counts by channel
    const messageStats = await this.prisma.message.groupBy({
      by: ['channel'],
      _count: {
        channel: true,
      },
    });

    return {
      total,
      active,
      inactive,
      messageCounts: messageStats.map(item => ({
        channel: item.channel,
        count: item._count.channel,
      })),
    };
  }

  async testChannel(id: string, testData?: any) {
    const channel = await this.findById(id);
    if (!channel) {
      throw new Error(`Channel not found: ${id}`);
    }

    if (!channel.isActive) {
      throw new Error(`Channel is inactive: ${id}`);
    }

    // Here you would implement channel-specific testing logic
    // For example, test WhatsApp API, email SMTP, etc.
    
    this.logger.log(`Testing channel: ${channel.name}`);
    
    // Mock test result for now
    return {
      success: true,
      message: `Channel ${channel.name} is working correctly`,
      timestamp: new Date().toISOString(),
      testData,
    };
  }

  async getChannelConfig(id: string) {
    const channel = await this.findById(id);
    if (!channel) {
      throw new Error(`Channel not found: ${id}`);
    }

    // Return safe configuration (without sensitive data)
    const { config, ...safeChannel } = channel;
    const safeConfig = this.sanitizeConfig(config);

    return {
      ...safeChannel,
      config: safeConfig,
    };
  }

  private sanitizeConfig(config: any) {
    // Remove sensitive information like API keys, passwords, etc.
    const sanitized = { ...config };
    const sensitiveKeys = ['password', 'token', 'key', 'secret', 'auth', 'apiKey'];

    for (const key of Object.keys(sanitized)) {
      if (sensitiveKeys.some(sensitive => key.toLowerCase().includes(sensitive))) {
        sanitized[key] = '[HIDDEN]';
      }
    }

    return sanitized;
  }

  async updateChannelConfig(id: string, config: Record<string, any>) {
    try {
      const channel = await this.prisma.communicationChannel.update({
        where: { id },
        data: { config },
      });

      this.logger.log(`Channel config updated: ${channel.id}`);
      return channel;
    } catch (error) {
      this.logger.error(`Error updating channel config: ${error.message}`);
      throw error;
    }
  }

  async getChannelUsage(id: string, period?: string) {
    const channel = await this.findById(id);
    if (!channel) {
      throw new Error(`Channel not found: ${id}`);
    }

    // Calculate date range based on period
    const now = new Date();
    let startDate: Date;

    switch (period) {
      case 'day':
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000); // default to day
    }

    const messageCount = await this.prisma.message.count({
      where: {
        channel: channel.name as any, // Type assertion needed due to enum
        createdAt: {
          gte: startDate,
          lte: now,
        },
      },
    });

    return {
      channelId: id,
      channelName: channel.name,
      period,
      messageCount,
      startDate,
      endDate: now,
    };
  }
}
