import { Injectable, Logger, BadGatewayException, UnauthorizedException, ForbiddenException, HttpException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';

export interface IServiceConfig {
  name: string;
  url: string;
  timeout: number;
  retries: number;
}

@Injectable()
export class ProxyService {
  private readonly logger = new Logger(ProxyService.name);
  private readonly services: Map<string, IServiceConfig> = new Map();
  private readonly httpClients: Map<string, AxiosInstance> = new Map();

  constructor(private readonly configService: ConfigService) {
    this.initializeServices();
  }

  private initializeServices(): void {
    const serviceConfigs: IServiceConfig[] = [
      {
        name: 'auth',
        url: this.configService.get('AUTH_SERVICE_URL') || 'http://localhost:4001',
        timeout: 5000,
        retries: 3,
      },
      {
        name: 'guest',
        url: this.configService.get('GUEST_SERVICE_URL') || 'http://localhost:4003',
        timeout: 5000,
        retries: 3,
      },
      {
        name: 'booking',
        url: this.configService.get('BOOKING_SERVICE_URL') || 'http://localhost:4002',
        timeout: 10000,
        retries: 3,
      },
      {
        name: 'payment',
        url: this.configService.get('PAYMENT_SERVICE_URL') || 'http://localhost:4004',
        timeout: 15000,
        retries: 3,
      },
      {
        name: 'notification',
        url: this.configService.get('NOTIFICATION_SERVICE_URL') || 'http://localhost:4005',
        timeout: 10000,
        retries: 3,
      },
      {
        name: 'hotel-management',
        url: this.configService.get('HOTEL_MANAGEMENT_SERVICE_URL') || 'http://localhost:4006',
        timeout: 5000,
        retries: 3,
      },
      {
        name: 'communication',
        url: this.configService.get('COMMUNICATION_SERVICE_URL') || 'http://localhost:4008',
        timeout: 5000,
        retries: 3,
      },
      {
        name: 'consumption',
        url: this.configService.get('CONSUMPTION_SERVICE_URL') || 'http://localhost:4007',
        timeout: 5000,
        retries: 3,
      },
      {
        name: 'financial',
        url: this.configService.get('FINANCIAL_SERVICE_URL') || 'http://localhost:4009',
        timeout: 10000,
        retries: 3,
      },
      {
        name: 'superadmin',
        url: this.configService.get('SUPERADMIN_SERVICE_URL') || 'http://localhost:4010',
        timeout: 5000,
        retries: 3,
      },
    ];

    serviceConfigs.forEach((config) => {
      this.services.set(config.name, config);
      this.httpClients.set(
        config.name,
        axios.create({
          baseURL: config.url,
          timeout: config.timeout,
          headers: {
            'Content-Type': 'application/json',
          },
        }),
      );
    });

    this.logger.log('Service configurations initialized');
  }

  async proxyRequest(
    serviceName: string,
    method: string,
    path: string,
    data?: any,
    headers?: Record<string, string>,
  ): Promise<any> {
    const service = this.services.get(serviceName);
    if (!service) {
      throw new BadGatewayException(`Service ${serviceName} not found`);
    }

    const client = this.httpClients.get(serviceName);
    if (!client) {
      throw new BadGatewayException(`HTTP client for ${serviceName} not found`);
    }

    const config: AxiosRequestConfig = {
      method: method.toLowerCase() as any,
      url: path,
      headers: {
        ...headers,
        'X-Gateway-Request': 'true',
        'X-Gateway-Service': serviceName,
      },
    };

    if (data && ['post', 'put', 'patch'].includes(method.toLowerCase())) {
      config.data = data;
    }

    try {
      this.logger.debug(`Proxying ${method.toUpperCase()} ${serviceName}${path}`);
      
      const response = await client.request(config);
      
      this.logger.debug(
        `Proxy response: ${response.status} ${serviceName}${path}`,
      );
      
      return {
        data: response.data,
        status: response.status,
        headers: response.headers,
      };
    } catch (error: any) {
      this.logger.error(
        `Proxy error for ${serviceName}${path}: ${error.message}`,
        error.stack,
      );

      if (error.response) {
        // Service responded with error - pass through the actual status code
        const status = error.response.status;
        const data = error.response.data;
        
        // Pass through HTTP status codes appropriately
        if (status === 401) {
          throw new UnauthorizedException(data.message || 'Unauthorized');
        }
        
        if (status === 403) {
          throw new ForbiddenException(data.message || 'Forbidden');
        }
        
        // For 4xx errors, pass through as HttpException
        if (status >= 400 && status < 500) {
          throw new HttpException(data.message || data, status);
        }
        
        // For 5xx errors, wrap as bad gateway
        throw new BadGatewayException({
          message: `Service ${serviceName} error`,
          status: error.response.status,
          data: error.response.data,
        });
      } else if (error.request) {
        // Service is unreachable
        throw new BadGatewayException({
          message: `Service ${serviceName} is unreachable`,
          status: 503,
        });
      } else {
        // Other error
        throw new BadGatewayException({
          message: `Gateway error: ${error.message}`,
          status: 500,
        });
      }
    }
  }

  getServiceUrl(serviceName: string): string | undefined {
    const service = this.services.get(serviceName);
    return service?.url;
  }

  getServiceHealth(serviceName: string): Promise<boolean> {
    const service = this.services.get(serviceName);
    if (!service) {
      return Promise.resolve(false);
    }

    const client = this.httpClients.get(serviceName);
    if (!client) {
      return Promise.resolve(false);
    }

    // Services with global prefix api/v1
    const servicesWithPrefix = ['consumption', 'payment', 'notification', 'hotel-management', 'communication', 'financial'];
    const healthPath = servicesWithPrefix.includes(serviceName) ? '/api/v1/health' : '/health';

    return client
      .get(healthPath)
      .then((response) => response.status === 200)
      .catch(() => false);
  }

  async getAllServicesHealth(): Promise<Record<string, boolean>> {
    const healthChecks = await Promise.allSettled(
      Array.from(this.services.keys()).map(async (serviceName) => ({
        service: serviceName,
        healthy: await this.getServiceHealth(serviceName),
      })),
    );

    const result: Record<string, boolean> = {};
    healthChecks.forEach((check) => {
      if (check.status === 'fulfilled') {
        result[check.value.service] = check.value.healthy;
      }
    });

    return result;
  }
}
