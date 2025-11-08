// Guard para validação de API Key e extração de Hotel ID
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { Observable } from 'rxjs';

/**
 * Guard para validar API Key e extrair informações de autenticação
 * Valida os headers:
 * - X-API-Key: API Key do hotel
 * - X-Hotel-ID: ID do hotel
 * - X-Totem-ID: ID do totem
 */
@Injectable()
export class ApiKeyGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    
    // Extrai headers
    const apiKey = request.headers['x-api-key'];
    const hotelId = request.headers['x-hotel-id'];
    const totemId = request.headers['x-totem-id'];

    // Valida presença dos headers
    if (!apiKey) {
      throw new UnauthorizedException('API Key não fornecida');
    }

    if (!hotelId) {
      throw new BadRequestException('Hotel ID não fornecido');
    }

    if (!totemId) {
      throw new BadRequestException('Totem ID não fornecido');
    }

    // TODO: Validar API Key no banco de dados ou serviço de autenticação
    // Por enquanto, apenas valida formato básico
    if (apiKey.length < 10) {
      throw new UnauthorizedException('API Key inválida');
    }

    // Adiciona informações de autenticação ao request
    request.auth = {
      apiKey,
      hotelId,
      totemId,
      isAuthenticated: true,
    };

    console.log('[ApiKeyGuard] Autenticação bem-sucedida:', {
      hotelId,
      totemId,
      apiKey: `${apiKey.substring(0, 10)}...`,
    });

    return true;
  }
}

