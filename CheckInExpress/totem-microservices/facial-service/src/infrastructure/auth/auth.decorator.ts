// Decorators para extração de informações de autenticação
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Interface para dados de autenticação
 */
export interface AuthData {
  apiKey: string;
  hotelId: string;
  totemId: string;
  isAuthenticated: boolean;
}

/**
 * Decorator para extrair dados de autenticação completos
 */
export const Auth = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): AuthData => {
    const request = ctx.switchToHttp().getRequest();
    return request.auth;
  },
);

/**
 * Decorator para extrair apenas Hotel ID
 */
export const HotelId = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    return request.auth?.hotelId;
  },
);

/**
 * Decorator para extrair apenas Totem ID
 */
export const TotemId = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    return request.auth?.totemId;
  },
);

/**
 * Decorator para extrair apenas API Key
 */
export const ApiKey = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    return request.auth?.apiKey;
  },
);

