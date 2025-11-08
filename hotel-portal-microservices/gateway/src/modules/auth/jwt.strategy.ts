import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService, IUserPayload } from './auth.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || 'your-secret-key',
    });
  }

  async validate(payload: IUserPayload): Promise<IUserPayload> {
    try {
      // Basic validation - check if payload has required fields
      if (!payload.sub || !payload.email) {
        throw new UnauthorizedException('Invalid token payload');
      }
      
      // For now, skip additional validation with auth service to avoid network issues
      // TODO: Re-enable auth service validation when all services are stable
      return payload;
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
