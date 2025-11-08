import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { IoAdapter } from '@nestjs/platform-socket.io';
import helmet from 'helmet';
import compression from 'compression';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('NotificationService');
  
  try {
    const app = await NestFactory.create(AppModule, {
      logger: ['error', 'warn', 'log', 'debug', 'verbose'],
    });
    
    const configService = app.get(ConfigService);

    // Security middleware
    app.use(helmet());
    app.use(compression());

    // Global validation pipe
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
          enableImplicitConversion: true,
        },
      }),
    );

    // CORS configuration
    app.enableCors({
      origin: configService.get('CORS_ORIGINS', '*').split(','),
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Service-Name'],
      credentials: true,
    });

    // WebSocket adapter
    app.useWebSocketAdapter(new IoAdapter(app));

    // Swagger documentation
    const config = new DocumentBuilder()
      .setTitle('Notification Service API')
      .setDescription('Notification Microservice for CheckIn Express Totem System')
      .setVersion('1.0')
      .addBearerAuth()
      .addTag('notifications', 'Notification operations')
      .addTag('websocket', 'WebSocket operations')
      .addTag('health', 'Health checks')
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);

    // Start server
    const port = configService.get('PORT', 3004);
    const websocketPort = configService.get('WEBSOCKET_PORT', 3005);
    
    await app.listen(port);

    logger.log(`🚀 Notification Service is running on port ${port}`);
    logger.log(`🔌 WebSocket Server: ws://localhost:${websocketPort}`);
    logger.log(`📚 API Documentation: http://localhost:${port}/api/docs`);
    logger.log(`🏥 Health Check: http://localhost:${port}/health`);

  } catch (error) {
    logger.error('Failed to start Notification Service:', error);
    process.exit(1);
  }
}

bootstrap();
