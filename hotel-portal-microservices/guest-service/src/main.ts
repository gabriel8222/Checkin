import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
// import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
// import { IdempotencyInterceptor } from './common/interceptors/idempotency.interceptor';
// import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
// import { TracingMiddleware } from './common/middleware/tracing.middleware';
// import { setupPrometheus } from './config/prometheus.config';

// Initialize OpenTelemetry before importing any other modules
// import './config/tracing.config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  const configService = app.get(ConfigService);
  const logger = new Logger('Bootstrap');

  // Setup Prometheus metrics
  // setupPrometheus(app);

  // Global middleware
  // app.use(new TracingMiddleware().use);

  // Global pipes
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

  // Global interceptors
  // app.useGlobalInterceptors(new LoggingInterceptor());

  // Get IdempotencyInterceptor from DI container
  // const idempotencyInterceptor = app.get(IdempotencyInterceptor);
  // app.useGlobalInterceptors(idempotencyInterceptor);

  // Global filters
  // app.useGlobalFilters(new GlobalExceptionFilter());

  // CORS configuration
  app.enableCors({
    origin: configService.get('FRONTEND_URL') || 'http://localhost:3001',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Request-ID',
      'X-Idempotency-Key',
      'traceparent',
    ],
  });

  // Swagger configuration
  const config = new DocumentBuilder()
    .setTitle('Guest Service API')
    .setDescription('Guest Management Microservice for Hotel Portal')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth',
    )
    .addTag('guests', 'Guest management endpoints')
    .addTag('profiles', 'Guest profile endpoints')
    .addTag('documents', 'Guest document endpoints')
    .addTag('preferences', 'Guest preference endpoints')
    .addTag('addresses', 'Guest address endpoints')
    .addTag('emergency-contacts', 'Emergency contact endpoints')
    .addTag('loyalty', 'Loyalty program endpoints')
    .addTag('check-ins', 'Check-in management endpoints')
    .addTag('check-outs', 'Check-out management endpoints')
    .addTag('reviews', 'Guest review endpoints')
    .addTag('feedback', 'Guest feedback endpoints')
    .addTag('activities', 'Guest activity endpoints')
    .addTag('sessions', 'Guest session endpoints')
    .addTag('verifications', 'Guest verification endpoints')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  // Global prefix
  app.setGlobalPrefix('api/v1');

  const port = configService.get('PORT') || 4003;
  await app.listen(port);

  logger.log(`🚀 Guest Service running on port ${port}`);
  logger.log(`📚 API Documentation available at http://localhost:${port}/api/docs`);
  logger.log(`📊 Metrics available at http://localhost:${port}/metrics`);
  logger.log(`🏥 Health check available at http://localhost:${port}/health`);
}

bootstrap().catch((error) => {
  console.error('Failed to start Guest Service:', error);
  process.exit(1);
});
