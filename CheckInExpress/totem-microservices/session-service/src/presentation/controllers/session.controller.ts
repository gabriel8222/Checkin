import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpStatus,
  HttpException,
  Logger,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CommandBus, QueryBus } from '@nestjs/cqrs';

// Commands
import { CreateSessionCommand } from '../../domain/session/commands/create-session.command';
import { CompleteSessionCommand } from '../../domain/session/commands/complete-session.command';
import { CancelSessionCommand } from '../../domain/session/commands/cancel-session.command';

// Queries
import { GetSessionQuery } from '../../domain/session/queries/get-session.query';
import { GetSessionStatsQuery } from '../../domain/session/queries/get-session-stats.query';

// DTOs
import {
  CreateSessionDto,
  SessionResponseDto,
  SessionStatsDto,
} from '../dto/session.dto';
import { ApiResponseDto } from '../dto/common.dto';

// Auth
import { ApiKeyGuard } from '../../infrastructure/auth/api-key.guard';
import { HotelId, TotemId } from '../../infrastructure/auth/auth.decorator';

@ApiTags('sessions')
@Controller('api/v1/sessions')
@UseGuards(ApiKeyGuard)
export class SessionController {
  private readonly logger = new Logger(SessionController.name);

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({
    summary: 'Create a new session',
    description: 'Creates a new session for check-in or check-out operations',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Session created successfully',
    type: ApiResponseDto<SessionResponseDto>,
  })
  async createSession(
    @HotelId() hotelId: string,
    @TotemId() totemId: string,
    @Body() createSessionDto: CreateSessionDto,
  ): Promise<ApiResponseDto<SessionResponseDto>> {
    try {
      this.logger.log(`Creating session for hotel: ${hotelId}, totem: ${totemId}`);

      const session = await this.commandBus.execute(
        new CreateSessionCommand(
          hotelId,
          totemId,
          createSessionDto.operationType,
          createSessionDto.sessionTimeoutMinutes,
        ),
      );

      const response: SessionResponseDto = {
        sessionId: session.getId(),
        hotelId: session.getHotelId().toString(),
        status: session.getStatus(),
        totemId: session.getTotemId().toString(),
        operationType: session.getOperationType(),
        reservationCode: session.getReservationCode()?.toString(),
        startedAt: session.toJSON().startedAt,
        expiresAt: session.toJSON().expiresAt,
        completedAt: session.toJSON().completedAt,
        hasQRValidation: session.hasQRValidation(),
        hasFacialValidation: session.hasFacialValidation(),
        isReadyToComplete: session.isReadyToComplete(),
        remainingSeconds: this.calculateRemainingSeconds(session.toJSON().expiresAt),
      };

      return ApiResponseDto.success('Session created successfully', response);
    } catch (error) {
      this.logger.error(`Failed to create session: ${error.message}`, error.stack);
      throw new HttpException(
        'Failed to create session',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(':sessionId')
  @ApiOperation({
    summary: 'Get session details',
    description: 'Retrieves detailed information about a specific session',
  })
  @ApiParam({
    name: 'sessionId',
    description: 'Session ID',
    example: 'SESSION_ABC123DEF456',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Session found',
    type: ApiResponseDto<SessionResponseDto>,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Session not found',
  })
  async getSession(
    @HotelId() hotelId: string,
    @Param('sessionId') sessionId: string,
  ): Promise<ApiResponseDto<SessionResponseDto>> {
    try {
      const sessionData = await this.queryBus.execute(
        new GetSessionQuery(sessionId, hotelId),
      );

      return ApiResponseDto.success('Session found', sessionData);
    } catch (error) {
      if (error.message.includes('not found')) {
        throw new HttpException('Session not found', HttpStatus.NOT_FOUND);
      }
      
      this.logger.error(`Failed to get session: ${error.message}`, error.stack);
      throw new HttpException(
        'Failed to get session',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Put(':sessionId/complete')
  @ApiOperation({
    summary: 'Complete session',
    description: 'Marks a session as completed if all validations are done',
  })
  @ApiParam({
    name: 'sessionId',
    description: 'Session ID',
    example: 'SESSION_ABC123DEF456',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Session completed successfully',
    type: ApiResponseDto,
  })
  async completeSession(
    @HotelId() hotelId: string,
    @Param('sessionId') sessionId: string,
  ): Promise<ApiResponseDto> {
    try {
      await this.commandBus.execute(new CompleteSessionCommand(sessionId, hotelId));

      return ApiResponseDto.success('Session completed successfully');
    } catch (error) {
      if (error.message.includes('not found')) {
        throw new HttpException('Session not found', HttpStatus.NOT_FOUND);
      }
      
      this.logger.error(`Failed to complete session: ${error.message}`, error.stack);
      throw new HttpException(
        'Failed to complete session',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete(':sessionId')
  @ApiOperation({
    summary: 'Cancel session',
    description: 'Cancels an active session',
  })
  @ApiParam({
    name: 'sessionId',
    description: 'Session ID',
    example: 'SESSION_ABC123DEF456',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Session cancelled successfully',
    type: ApiResponseDto,
  })
  async cancelSession(
    @HotelId() hotelId: string,
    @Param('sessionId') sessionId: string,
  ): Promise<ApiResponseDto> {
    try {
      await this.commandBus.execute(new CancelSessionCommand(sessionId, hotelId));

      return ApiResponseDto.success('Session cancelled successfully');
    } catch (error) {
      if (error.message.includes('not found')) {
        throw new HttpException('Session not found', HttpStatus.NOT_FOUND);
      }
      
      this.logger.error(`Failed to cancel session: ${error.message}`, error.stack);
      throw new HttpException(
        'Failed to cancel session',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(':sessionId/stats')
  @ApiOperation({
    summary: 'Get session statistics',
    description: 'Retrieves statistics about a specific session',
  })
  @ApiParam({
    name: 'sessionId',
    description: 'Session ID',
    example: 'SESSION_ABC123DEF456',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Session statistics',
    type: ApiResponseDto<SessionStatsDto>,
  })
  async getSessionStats(
    @HotelId() hotelId: string,
    @Param('sessionId') sessionId: string,
  ): Promise<ApiResponseDto<SessionStatsDto>> {
    try {
      const stats = await this.queryBus.execute(
        new GetSessionStatsQuery(sessionId, hotelId),
      );

      return ApiResponseDto.success('Session statistics', stats);
    } catch (error) {
      if (error.message.includes('not found')) {
        throw new HttpException('Session not found', HttpStatus.NOT_FOUND);
      }
      
      this.logger.error(`Failed to get session stats: ${error.message}`, error.stack);
      throw new HttpException(
        'Failed to get session statistics',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  private calculateRemainingSeconds(expiresAt: Date): number {
    const now = new Date();
    const remainingMs = Math.max(0, new Date(expiresAt).getTime() - now.getTime());
    return Math.floor(remainingMs / 1000);
  }
}
