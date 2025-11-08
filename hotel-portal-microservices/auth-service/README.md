# Auth Service

Authentication and User Management Microservice for Hotel Portal.

## Overview

This service handles user authentication, authorization, and user management for the Hotel Portal microservices architecture. It provides JWT-based authentication with refresh tokens, user CRUD operations, and integrates with Redis for session management.

## Features

- 🔐 JWT-based authentication with access and refresh tokens
- 👥 User management (CRUD operations)
- 🔄 Token refresh mechanism
- 🛡️ Role-based access control (RBAC)
- 📊 Idempotency support for API operations
- 🔍 Health checks and metrics
- 📈 OpenTelemetry tracing
- 📊 Prometheus metrics
- 🚀 Redis session management

## Tech Stack

- **Framework**: NestJS
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis
- **Authentication**: JWT with Passport
- **Validation**: class-validator
- **Documentation**: Swagger/OpenAPI
- **Observability**: OpenTelemetry, Prometheus, Winston

## API Endpoints

### Authentication

- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - User logout
- `POST /api/v1/auth/validate` - Validate token

### User Management

- `GET /api/v1/users` - Get all users (admin only)
- `GET /api/v1/users/:id` - Get user by ID
- `POST /api/v1/users` - Create new user (admin only)
- `PATCH /api/v1/users/:id` - Update user (admin only)
- `DELETE /api/v1/users/:id` - Deactivate user (admin only)
- `PATCH /api/v1/users/:id/activate` - Activate user (admin only)

### System

- `GET /health` - Health check
- `GET /metrics` - Prometheus metrics
- `GET /api/docs` - Swagger documentation

## Environment Variables

Copy `env.example` to `.env` and configure:

```bash
# Server Configuration
NODE_ENV=development
PORT=4001

# Database
DATABASE_URL=postgresql://auth_user:auth_password@localhost:5432/auth_db?schema=public

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=30d

# Redis Configuration
REDIS_URL=redis://localhost:6379

# Observability
JAEGER_ENDPOINT=http://localhost:14268/api/traces

# CORS
FRONTEND_URL=http://localhost:3001
```

## Development Setup

### Prerequisites

- Node.js 18+
- PostgreSQL 15+
- Redis 7+
- Docker (optional)

### Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Setup database**:
   ```bash
   # Generate Prisma client
   npm run prisma:generate
   
   # Run migrations
   npm run prisma:migrate
   
   # Seed database
   npm run prisma:seed
   ```

3. **Start development server**:
   ```bash
   npm run start:dev
   ```

### Docker Development

```bash
# Build and run with docker-compose
docker-compose up auth-service --build
```

## Database Schema

### Users Table
- `id` (UUID, Primary Key)
- `name` (String)
- `email` (String, Unique)
- `password` (String, Hashed)
- `roles` (String Array)
- `isActive` (Boolean)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Refresh Tokens Table
- `id` (UUID, Primary Key)
- `userId` (UUID, Foreign Key)
- `token` (String, Unique)
- `expiresAt` (DateTime)
- `isActive` (Boolean)
- `createdAt` (DateTime)

### Sessions Table
- `id` (UUID, Primary Key)
- `userId` (UUID, Foreign Key)
- `token` (String, Unique)
- `expiresAt` (DateTime)
- `isActive` (Boolean)
- `createdAt` (DateTime)

### Idempotency Keys Table
- `id` (UUID, Primary Key)
- `key` (String, Unique)
- `result` (JSON)
- `expiresAt` (DateTime)
- `createdAt` (DateTime)

## Authentication Flow

1. **Registration**: User provides name, email, password
2. **Login**: User provides email, password → receives access + refresh tokens
3. **API Access**: Include `Authorization: Bearer <access_token>` header
4. **Token Refresh**: Use refresh token to get new access token
5. **Logout**: Invalidate refresh tokens and clear session

## Security Features

- **Password Hashing**: bcrypt with salt rounds 12
- **JWT Security**: Short-lived access tokens (15m), long-lived refresh tokens (30d)
- **Session Management**: Redis-based session storage
- **Idempotency**: Prevents duplicate operations
- **Input Validation**: class-validator for all inputs
- **CORS**: Configurable cross-origin resource sharing

## Observability

### Metrics (Prometheus)
- HTTP request count and duration
- Authentication attempts
- Token validations
- Database connections
- Redis connections

### Tracing (Jaeger)
- Distributed tracing across requests
- Database query tracing
- External service calls

### Logging
- Structured JSON logs
- Request/response logging
- Error tracking
- Performance monitoring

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

2. **Run migrations**:
   ```bash
   npm run prisma:deploy
   ```

3. **Start production server**:
   ```bash
   npm run start:prod
   ```

### Docker Production

```bash
# Build production image
docker build -t auth-service .

# Run container
docker run -p 4001:4001 \
  -e DATABASE_URL="postgresql://..." \
  -e JWT_SECRET="your-secret" \
  -e REDIS_URL="redis://..." \
  auth-service
```

## Default Users

After running the seed script, these users are available:

- **Admin**: `admin@hotel.com` / `admin123` (roles: admin, user)
- **Manager**: `manager@hotel.com` / `manager123` (roles: manager, user)
- **User**: `user@hotel.com` / `user123` (roles: user)

## API Documentation

Once the service is running, visit:
- **Swagger UI**: http://localhost:4001/api/docs
- **Health Check**: http://localhost:4001/health
- **Metrics**: http://localhost:4001/metrics

## Contributing

1. Follow the established code style
2. Write tests for new features
3. Update documentation
4. Ensure all tests pass
5. Follow conventional commit messages

## License

Private - Hotel Portal Project
