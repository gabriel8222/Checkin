import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../database/prisma.service';
import { RedisService } from '../../../database/redis.service';
import { LoginDto } from '../dto/login.dto';
import { RegisterDto } from '../dto/register.dto';
import { RefreshTokenDto } from '../dto/refresh-token.dto';
import { LoggerService } from '../../../common/logger/logger.service';
import { MetricsService } from '../../../common/metrics/metrics.service';
import * as bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

export interface IAuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: {
    id: string;
    name: string;
    email: string;
    roles: string[];
  };
}

export interface IUserPayload {
  sub: string;
  email: string;
  name: string;
  roles: string[];
  iat?: number;
  exp?: number;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly loggerService: LoggerService,
    private readonly metricsService: MetricsService,
  ) {}

  async register(registerDto: RegisterDto): Promise<{ message: string; user: any }> {
    const { name, email, password, roles = ['user'] } = registerDto;
    const requestId = uuidv4();

    try {
      // Check if user already exists
      const existingUser = await this.prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        throw new ConflictException('User with this email already exists');
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);

      // Create user
      const user = await this.prisma.user.create({
        data: {
          id: uuidv4(),
          name,
          email,
          password: hashedPassword,
          roles,
          isActive: true,
        },
      });

      // Remove password from response
      const { password: _, ...userWithoutPassword } = user;

      this.logger.log(`User registered successfully: ${email}`);
      
      return {
        message: 'User registered successfully',
        user: userWithoutPassword,
      };
    } catch (error) {
      this.logger.error(`Registration failed for ${email}:`, error);
      throw error;
    }
  }

  async login(loginDto: LoginDto): Promise<IAuthResponse> {
    const { email, password } = loginDto;
    const requestId = uuidv4();

    try {
      // Find user
      const user = await this.prisma.user.findUnique({
        where: { email },
      });

      if (!user || !user.isActive) {
        throw new UnauthorizedException('Invalid credentials');
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid credentials');
      }

      // Generate tokens
      const tokens = await this.generateTokens(user);

      // Store refresh token and session
      await this.storeRefreshToken(user.id, tokens.refreshToken);
      await this.storeSession(user.id, tokens.accessToken);

      this.logger.log(`User logged in successfully: ${email}`);

      return {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        expiresIn: this.getTokenExpiration(),
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          roles: user.roles,
        },
      };
    } catch (error) {
      this.logger.error(`Login failed for ${email}:`, error);
      throw error;
    }
  }

  async refreshToken(refreshTokenDto: RefreshTokenDto): Promise<{ accessToken: string; refreshToken: string; expiresIn: number }> {
    const { refreshToken } = refreshTokenDto;

    // Find refresh token in database
    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!storedToken || !storedToken.isActive || storedToken.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    if (!storedToken.user.isActive) {
      throw new UnauthorizedException('User account is inactive');
    }

    // Generate new tokens
    const tokens = await this.generateTokens(storedToken.user);

    // Invalidate old refresh token
    await this.prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { isActive: false },
    });

    // Store new refresh token and session
    await this.storeRefreshToken(storedToken.user.id, tokens.refreshToken);
    await this.storeSession(storedToken.user.id, tokens.accessToken);

    this.logger.log(`Token refreshed successfully for user: ${storedToken.user.email}`);

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      expiresIn: this.getTokenExpiration(),
    };
  }

  async logout(userId: string): Promise<{ message: string }> {
    // Invalidate all refresh tokens for user
    await this.prisma.refreshToken.updateMany({
      where: { userId, isActive: true },
      data: { isActive: false },
    });

    // Remove session from Redis
    await this.redis.del(`session:${userId}`);

    this.logger.log(`User logged out successfully: ${userId}`);

    return { message: 'Logged out successfully' };
  }

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (user && user.isActive) {
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (isPasswordValid) {
        const { password: _, ...result } = user;
        return result;
      }
    }
    return null;
  }

  async getUserById(id: string): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async validateToken(token: string): Promise<IUserPayload> {
    try {
      const payload = this.jwtService.verify(token) as IUserPayload;
      
      // Verify user still exists and is active
      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user || !user.isActive) {
        throw new UnauthorizedException('Invalid token');
      }

      return payload;
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  private async generateTokens(user: any): Promise<{ accessToken: string; refreshToken: string }> {
    const payload: IUserPayload = {
      sub: user.id,
      email: user.email,
      name: user.name,
      roles: user.roles,
    };

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: this.configService.get('JWT_EXPIRES_IN') || '15m',
    });

    const refreshToken = this.jwtService.sign(
      { sub: user.id },
      {
        expiresIn: this.configService.get('REFRESH_TOKEN_EXPIRES_IN') || '30d',
      },
    );

    return { accessToken, refreshToken };
  }

  private async storeRefreshToken(userId: string, refreshToken: string): Promise<void> {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30); // 30 days

    await this.prisma.refreshToken.create({
      data: {
        id: uuidv4(),
        userId,
        token: refreshToken,
        expiresAt,
        isActive: true,
      },
    });
  }

  private async storeSession(userId: string, accessToken: string): Promise<void> {
    const sessionData = {
      userId,
      accessToken,
      createdAt: new Date().toISOString(),
    };

    await this.redis.set(
      `session:${userId}`,
      JSON.stringify(sessionData),
      15 * 60, // 15 minutes
    );
  }

  private getTokenExpiration(): number {
    const expiresIn = this.configService.get('JWT_EXPIRES_IN') || '15m';
    // Convert to seconds
    if (expiresIn.endsWith('m')) {
      return parseInt(expiresIn) * 60;
    } else if (expiresIn.endsWith('h')) {
      return parseInt(expiresIn) * 60 * 60;
    } else if (expiresIn.endsWith('d')) {
      return parseInt(expiresIn) * 60 * 60 * 24;
    }
    return 900; // Default 15 minutes
  }
}