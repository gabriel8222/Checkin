# Booking Service

Booking and Reservation Management Microservice for Hotel Portal.

## Overview

This service handles hotel bookings, reservations, check-in/check-out processes, and integrates with other microservices through Kafka events. It provides comprehensive booking management with real-time updates via WebSocket.

## Features

- 🏨 **Booking Management**: Create, update, cancel bookings
- 🚪 **Check-in/Check-out**: Guest arrival and departure management
- 🏠 **Room Management**: Room assignment and availability tracking
- 📊 **Real-time Updates**: WebSocket events for live updates
- 🔄 **Event Streaming**: Kafka integration for inter-service communication
- 📈 **Observability**: Comprehensive logging, metrics, and tracing
- 🛡️ **Idempotency**: Prevents duplicate operations
- 🔍 **Health Checks**: Service health monitoring

## Tech Stack

- **Framework**: NestJS
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis
- **Event Streaming**: Kafka
- **Real-time**: WebSocket
- **Validation**: class-validator
- **Documentation**: Swagger/OpenAPI
- **Observability**: OpenTelemetry, Prometheus, Winston

## API Endpoints

### Bookings

- `POST /api/v1/bookings` - Create new booking
- `GET /api/v1/bookings` - Get all bookings (with filters)
- `GET /api/v1/bookings/:id` - Get booking by ID
- `PATCH /api/v1/bookings/:id/status` - Update booking status
- `PATCH /api/v1/bookings/:id/approve` - Approve booking
- `PATCH /api/v1/bookings/:id/reject` - Reject booking
- `PATCH /api/v1/bookings/:id/assign-room` - Assign room to booking
- `PATCH /api/v1/bookings/:id/check-in` - Check-in guest
- `PATCH /api/v1/bookings/:id/check-out` - Check-out guest
- `PATCH /api/v1/bookings/:id/cancel` - Cancel booking
- `DELETE /api/v1/bookings/:id` - Delete booking

### System

- `GET /health` - Health check
- `GET /metrics` - Prometheus metrics
- `GET /api/docs` - Swagger documentation

## Environment Variables

Copy `env.example` to `.env` and configure:

```bash
# Server Configuration
NODE_ENV=development
PORT=4002

# Database
DATABASE_URL=postgresql://booking_user:booking_password@localhost:5433/booking_db?schema=public

# Redis Configuration
REDIS_URL=redis://localhost:6379

# Kafka Configuration
KAFKA_BROKER=localhost:9092

# Service URLs
AUTH_SERVICE_URL=http://localhost:4001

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
- Kafka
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
docker-compose up booking-service --build
```

## Database Schema

### Hotels Table
- `id` (UUID, Primary Key)
- `name` (String)
- `cnpj` (String, Unique)
- `address` (String)
- `city` (String)
- `state` (String)
- `zipCode` (String)
- `phone` (String)
- `email` (String)
- `isActive` (Boolean)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Rooms Table
- `id` (UUID, Primary Key)
- `hotelId` (UUID, Foreign Key)
- `number` (String)
- `type` (String)
- `capacity` (Integer)
- `price` (Float)
- `description` (String)
- `amenities` (String Array)
- `isActive` (Boolean)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Guests Table
- `id` (UUID, Primary Key)
- `name` (String)
- `email` (String)
- `phone` (String)
- `document` (String, Unique)
- `birthDate` (DateTime)
- `nationality` (String)
- `address` (String)
- `city` (String)
- `state` (String)
- `zipCode` (String)
- `isActive` (Boolean)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Bookings Table
- `id` (UUID, Primary Key)
- `hotelId` (UUID, Foreign Key)
- `roomId` (UUID, Foreign Key)
- `guestId` (UUID, Foreign Key)
- `checkIn` (DateTime)
- `checkOut` (DateTime)
- `adults` (Integer)
- `children` (Integer)
- `status` (String)
- `totalAmount` (Float)
- `currency` (String)
- `notes` (String)
- `idempotencyKey` (String, Unique)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Consumptions Table
- `id` (UUID, Primary Key)
- `bookingId` (UUID, Foreign Key)
- `hotelId` (UUID, Foreign Key)
- `guestId` (UUID, Foreign Key)
- `description` (String)
- `quantity` (Integer)
- `unitPrice` (Float)
- `totalPrice` (Float)
- `category` (String)
- `consumedAt` (DateTime)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Payments Table
- `id` (UUID, Primary Key)
- `bookingId` (UUID, Foreign Key)
- `amount` (Float)
- `currency` (String)
- `status` (String)
- `paymentMethod` (String)
- `gatewayReference` (String)
- `gatewayResponse` (JSON)
- `processedAt` (DateTime)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### FNRH Table
- `id` (UUID, Primary Key)
- `bookingId` (UUID, Foreign Key)
- `guestId` (UUID, Foreign Key)
- `documentType` (String)
- `documentNumber` (String)
- `documentImage` (String)
- `status` (String)
- `validatedAt` (DateTime)
- `validatedBy` (String)
- `notes` (String)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

## Booking Flow

1. **Create Booking**: Guest creates booking with hotel, room, dates
2. **Validation**: System validates room availability and guest information
3. **Approval**: Booking can be approved or rejected by staff
4. **Room Assignment**: Specific room can be assigned to confirmed booking
5. **Check-in**: Guest arrives and checks in
6. **Stay**: Guest can consume services (tracked in consumptions)
7. **Check-out**: Guest departs and checks out
8. **Payment**: Payment processing (handled by payment service)

## Event Streaming

### Published Events

- `booking.created.v1` - New booking created
- `booking.updated.v1` - Booking updated
- `booking.cancelled.v1` - Booking cancelled
- `booking.approved.v1` - Booking approved
- `booking.rejected.v1` - Booking rejected
- `booking.checkin.v1` - Guest checked in
- `booking.checkout.v1` - Guest checked out
- `guest.registered.v1` - New guest registered
- `consumption.created.v1` - New consumption recorded
- `payment.created.v1` - Payment created
- `payment.succeeded.v1` - Payment succeeded
- `payment.failed.v1` - Payment failed
- `fnrh.validated.v1` - FNRH validated

### WebSocket Events

- `booking-created` - Real-time booking creation
- `booking-updated` - Real-time booking updates
- `booking-approved` - Real-time booking approval
- `booking-rejected` - Real-time booking rejection
- `check-in` - Real-time check-in notifications
- `check-out` - Real-time check-out notifications
- `room-assigned` - Real-time room assignment
- `dashboard-update` - Dashboard data updates
- `system-notification` - System notifications

## Business Rules

### Booking Status Transitions
- `pending` → `confirmed` | `cancelled`
- `confirmed` → `checked-in` | `cancelled`
- `checked-in` → `checked-out`
- `checked-out` → (final state)
- `cancelled` → (final state)

### Room Availability
- Rooms are checked for conflicts during booking creation
- Only confirmed and checked-in bookings block availability
- Room assignment can be changed for confirmed bookings

### Check-in/Check-out Rules
- Check-in only allowed for confirmed bookings on or after check-in date
- Check-out only allowed for checked-in guests
- Overdue check-outs are tracked but not automatically processed

## Observability

### Metrics (Prometheus)
- HTTP request count and duration
- Booking operations counter
- Room availability status
- Kafka events counter
- Database connections
- Redis connections

### Tracing (Jaeger)
- Distributed tracing across requests
- Database query tracing
- Kafka event tracing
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
docker build -t booking-service .

# Run container
docker run -p 4002:4002 \
  -e DATABASE_URL="postgresql://..." \
  -e REDIS_URL="redis://..." \
  -e KAFKA_BROKER="localhost:9092" \
  booking-service
```

## Sample Data

After running the seed script, these sample data are available:

- **Hotel**: Hotel CheckIn Express (CNPJ: 12345678000199)
- **Rooms**: 3 rooms (single, double, suite)
- **Guest**: João Silva (CPF: 12345678901)
- **Booking**: Sample booking in pending status

## API Documentation

Once the service is running, visit:
- **Swagger UI**: http://localhost:4002/api/docs
- **Health Check**: http://localhost:4002/health
- **Metrics**: http://localhost:4002/metrics

## Contributing

1. Follow the established code style
2. Write tests for new features
3. Update documentation
4. Ensure all tests pass
5. Follow conventional commit messages

## License

Private - Hotel Portal Project
