# API Gateway

API Gateway for Hotel Portal Microservices Architecture.

## Overview

The API Gateway serves as the single entry point for all client requests to the Hotel Portal microservices. It handles authentication, request routing, load balancing, and provides a unified API interface.

## Features

- 🔀 **Request Routing**: Routes requests to appropriate microservices
- 🔐 **Authentication**: JWT-based authentication and authorization
- 📊 **Load Balancing**: Distributes requests across service instances
- 🛡️ **Security**: CORS, rate limiting, and request validation
- 📈 **Observability**: Comprehensive logging, metrics, and tracing
- 🔌 **WebSocket Support**: Real-time communication with clients
- 📚 **API Documentation**: Unified Swagger documentation
- 🏥 **Health Checks**: Service health monitoring

## Architecture

```
Client Request → API Gateway → Microservice
                     ↓
                Authentication
                     ↓
                Request Routing
                     ↓
                Response Aggregation
```

## API Endpoints

### Authentication Routes
- `POST /api/v1/auth/*` → Auth Service
- `GET /api/v1/auth/*` → Auth Service

### Business Logic Routes
- `GET /api/v1/bookings/*` → Booking Service
- `POST /api/v1/bookings/*` → Booking Service
- `PUT /api/v1/bookings/*` → Booking Service
- `DELETE /api/v1/bookings/*` → Booking Service

- `GET /api/v1/guests/*` → Guest Service
- `POST /api/v1/guests/*` → Guest Service
- `PUT /api/v1/guests/*` → Guest Service

- `GET /api/v1/payments/*` → Payment Service
- `POST /api/v1/payments/*` → Payment Service

- `GET /api/v1/notifications/*` → Notification Service
- `POST /api/v1/notifications/*` → Notification Service

### System Routes
- `GET /health` → Gateway Health Check
- `GET /metrics` → Prometheus Metrics
- `GET /api/docs` → Swagger Documentation

## Environment Variables

Copy `env.example` to `.env` and configure:

```bash
# Server Configuration
NODE_ENV=development
PORT=3000

# Service URLs
AUTH_SERVICE_URL=http://localhost:4001
BOOKING_SERVICE_URL=http://localhost:4002
GUEST_SERVICE_URL=http://localhost:4003
PAYMENT_SERVICE_URL=http://localhost:4004
NOTIFICATION_SERVICE_URL=http://localhost:4005

# JWT Configuration (must match auth-service)
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=15m

# Observability
JAEGER_ENDPOINT=http://localhost:14268/api/traces

# CORS
FRONTEND_URL=http://localhost:3001
```

## Development Setup

### Prerequisites

- Node.js 18+
- All microservices running
- Redis (for session management)
- Jaeger (for tracing)

### Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start development server**:
   ```bash
   npm run start:dev
   ```

### Docker Development

```bash
# Build and run with docker-compose
docker-compose up gateway --build
```

## Request Flow

1. **Client Request**: Client sends request to gateway
2. **Authentication**: Gateway validates JWT token
3. **Routing**: Gateway determines target microservice
4. **Proxy**: Gateway forwards request to microservice
5. **Response**: Gateway returns microservice response to client

## Authentication

The gateway validates JWT tokens by:
1. Verifying token signature locally
2. Validating token with auth service
3. Extracting user information
4. Forwarding user context to microservices

## WebSocket Support

The gateway provides WebSocket support for real-time features:
- Booking updates
- Payment notifications
- System alerts
- Dashboard updates

## Observability

### Metrics (Prometheus)
- HTTP request count and duration
- Service health status
- Proxy errors
- Active connections

### Tracing (Jaeger)
- Request tracing across services
- Performance monitoring
- Error tracking

### Logging
- Structured JSON logs
- Request/response logging
- Error tracking
- Performance monitoring

## Health Checks

The gateway provides comprehensive health checks:
- Memory usage
- Disk space
- Service connectivity
- Overall system health

## Error Handling

The gateway handles various error scenarios:
- Service unavailable (502 Bad Gateway)
- Authentication failures (401 Unauthorized)
- Invalid requests (400 Bad Request)
- Internal errors (500 Internal Server Error)

## Security Features

- **CORS**: Configurable cross-origin resource sharing
- **JWT Validation**: Secure token validation
- **Request Validation**: Input validation and sanitization
- **Rate Limiting**: Protection against abuse
- **Headers Forwarding**: Secure header propagation

## Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov

# Watch mode
npm run test:watch
```

## Production Deployment

1. **Build application**:
   ```bash
   npm run build
   ```

2. **Start production server**:
   ```bash
   npm run start:prod
   ```

### Docker Production

```bash
# Build production image
docker build -t api-gateway .

# Run container
docker run -p 3000:3000 \
  -e AUTH_SERVICE_URL="http://auth-service:4001" \
  -e BOOKING_SERVICE_URL="http://booking-service:4002" \
  -e JWT_SECRET="your-secret" \
  api-gateway
```

## API Documentation

Once the gateway is running, visit:
- **Swagger UI**: http://localhost:3000/api/docs
- **Health Check**: http://localhost:3000/health
- **Metrics**: http://localhost:3000/metrics

## WebSocket Events

The gateway emits the following WebSocket events:

### Booking Events
- `booking-created`
- `booking-updated`
- `booking-approved`
- `booking-rejected`
- `check-in`
- `check-out`

### Payment Events
- `payment-created`
- `payment-succeeded`
- `payment-failed`

### Notification Events
- `notification-sent`
- `system-notification`

### Dashboard Events
- `dashboard-update`

## Contributing

1. Follow the established code style
2. Write tests for new features
3. Update documentation
4. Ensure all tests pass
5. Follow conventional commit messages

## License

Private - Hotel Portal Project
