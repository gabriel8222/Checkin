import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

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
  private readonly authServiceUrl: string;

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    this.authServiceUrl = this.configService.get('AUTH_SERVICE_URL') || 'http://localhost:4001';
  }

  async validateToken(token: string): Promise<IUserPayload> {
    try {
      // First, verify the JWT locally
      const payload = this.jwtService.verify(token) as IUserPayload;
      
      // Then, validate with auth service to ensure user is still active
      try {
        await axios.get(`${this.authServiceUrl}/api/v1/auth/validate`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          timeout: 5000,
        });
      } catch (error: any) {
        this.logger.warn(`Token validation failed with auth service: ${error.message}`);
        throw new UnauthorizedException('Token validation failed');
      }

      return payload;
    } catch (error: any) {
      this.logger.warn(`Token validation failed: ${error.message}`);
      throw new UnauthorizedException('Invalid token');
    }
  }

  async getUserById(userId: string): Promise<any> {
    try {
      const response = await axios.get(`${this.authServiceUrl}/api/v1/users/${userId}`, {
        timeout: 5000,
      });
      return response.data;
    } catch (error: any) {
      this.logger.error(`Failed to get user ${userId}: ${error.message}`);
      throw new UnauthorizedException('User not found');
    }
  }
}
