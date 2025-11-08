# Hotel Management Service

Hotel and User Management Microservice for Hotel Portal.

## Overview

This service handles hotel management, user management, role-based access control, and room management for the hotel portal system. It provides comprehensive management capabilities for hotels, users, roles, permissions, and rooms with real-time updates via WebSocket and event streaming via Kafka.

## Features

- 🏨 **Hotel Management**: Create, update, and manage hotels
- 👥 **User Management**: Portal user management with roles and permissions
- 🔐 **Role-Based Access Control**: Granular permissions system
- 🏠 **Room Management**: Room types, pricing, and availability
- 🔄 **Event Streaming**: Kafka integration for inter-service communication
- 📊 **Real-time Updates**: WebSocket events for live updates
- 📈 **Observability**: Comprehensive logging, metrics, and tracing
- 🛡️ **Idempotency**: Prevents duplicate operations
- 🔍 **Health Checks**: Service health monitoring
- 🚨 **Audit Trail**: Complete operation history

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

### Hotels

- `POST /api/v1/hotels` - Create new hotel
- `GET /api/v1/hotels` - Get all hotels (with filters)
- `GET /api/v1/hotels/:id` - Get hotel by ID
- `PUT /api/v1/hotels/:id` - Update hotel
- `DELETE /api/v1/hotels/:id` - Delete hotel
- `PATCH /api/v1/hotels/:id/activate` - Activate hotel
- `PATCH /api/v1/hotels/:id/deactivate` - Deactivate hotel

### Users

- `POST /api/v1/users` - Create new user
- `GET /api/v1/users` - Get all users (with filters)
- `GET /api/v1/users/:id` - Get user by ID
- `PUT /api/v1/users/:id` - Update user
- `DELETE /api/v1/users/:id` - Delete user
- `PATCH /api/v1/users/:id/activate` - Activate user
- `PATCH /api/v1/users/:id/deactivate` - Deactivate user
- `POST /api/v1/users/:id/assign-hotel` - Assign user to hotel
- `DELETE /api/v1/users/:id/unassign-hotel` - Unassign user from hotel

### Roles

- `POST /api/v1/roles` - Create new role
- `GET /api/v1/roles` - Get all roles
- `GET /api/v1/roles/:id` - Get role by ID
- `PUT /api/v1/roles/:id` - Update role
- `DELETE /api/v1/roles/:id` - Delete role

### Permissions

- `POST /api/v1/permissions` - Create new permission
- `GET /api/v1/permissions` - Get all permissions
- `GET /api/v1/permissions/:id` - Get permission by ID
- `PUT /api/v1/permissions/:id` - Update permission
- `DELETE /api/v1/permissions/:id` - Delete permission

### Rooms

- `POST /api/v1/rooms` - Create new room
- `GET /api/v1/rooms` - Get all rooms (with filters)
- `GET /api/v1/rooms/:id` - Get room by ID
- `PUT /api/v1/rooms/:id` - Update room
- `DELETE /api/v1/rooms/:id` - Delete room
- `PATCH /api/v1/rooms/:id/activate` - Activate room
- `PATCH /api/v1/rooms/:id/deactivate` - Deactivate room

### System

- `GET /health` - Health check
- `GET /metrics` - Prometheus metrics
- `GET /api/docs` - Swagger documentation

## Environment Variables

Copy `env.example` to `.env` and configure:

```bash
# Server Configuration
NODE_ENV=development
PORT=4006

# Database
DATABASE_URL=postgresql://hotel_management_user:hotel_management_password@localhost:5436/hotel_management_db?schema=public

# Redis Configuration
REDIS_URL=redis://localhost:6379

# Kafka Configuration
KAFKA_BROKER=localhost:9092

# Service URLs
AUTH_SERVICE_URL=http://localhost:4001
BOOKING_SERVICE_URL=http://localhost:4002
GUEST_SERVICE_URL=http://localhost:4003
PAYMENT_SERVICE_URL=http://localhost:4004

# Observability
JAEGER_ENDPOINT=http://localhost:14268/api/traces

# CORS
FRONTEND_URL=http://localhost:3001
BASE_URL=http://localhost:4006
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
docker-compose up hotel-management-service --build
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
- `website` (String)
- `description` (String)
- `amenities` (String Array)
- `policies` (JSON)
- `settings` (JSON)
- `isActive` (Boolean)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Portal Users Table
- `id` (UUID, Primary Key)
- `email` (String, Unique)
- `password` (String)
- `name` (String)
- `role` (String)
- `permissions` (String Array)
- `isActive` (Boolean)
- `lastLogin` (DateTime)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Roles Table
- `id` (UUID, Primary Key)
- `name` (String, Unique)
- `displayName` (String)
- `description` (String)
- `permissions` (String Array)
- `isActive` (Boolean)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Permissions Table
- `id` (UUID, Primary Key)
- `name` (String, Unique)
- `displayName` (String)
- `description` (String)
- `resource` (String)
- `action` (String)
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
- `images` (String Array)
- `isActive` (Boolean)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Hotel Users Table
- `id` (UUID, Primary Key)
- `hotelId` (UUID, Foreign Key)
- `userId` (UUID, Foreign Key)
- `role` (String)
- `permissions` (String Array)
- `isActive` (Boolean)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

## Event Streaming

### Published Events

- `hotel.created.v1` - New hotel created
- `hotel.updated.v1` - Hotel updated
- `hotel.deactivated.v1` - Hotel deactivated
- `user.created.v1` - New user created
- `user.updated.v1` - User updated
- `user.deactivated.v1` - User deactivated
- `user.login.v1` - User logged in
- `room.created.v1` - New room created
- `room.updated.v1` - Room updated
- `room.deactivated.v1` - Room deactivated
- `role.created.v1` - New role created
- `role.updated.v1` - Role updated
- `permission.created.v1` - New permission created
- `hotel.user.assigned.v1` - User assigned to hotel
- `hotel.user.unassigned.v1` - User unassigned from hotel
- `system.alert.v1` - System alert

### WebSocket Events

- `hotel-created`, `hotel-updated`, `hotel-deactivated`
- `user-created`, `user-updated`, `user-deactivated`, `user-login`
- `room-created`, `room-updated`, `room-deactivated`
- `role-created`, `role-updated`
- `permission-created`
- `hotel-user-assigned`, `hotel-user-unassigned`
- `system-alert`
- `dashboard-update`, `system-notification`

## Role-Based Access Control

### Default Roles

1. **Admin**: Full system access
   - All permissions
   - Can manage all hotels, users, roles, and permissions

2. **Manager**: Hotel management access
   - Bookings management
   - User management (limited)
   - Hotel and room management

3. **Receptionist**: Operational access
   - Bookings management
   - Room management (limited)

### Permission System

Permissions are structured as `resource.action`:
- `bookings.read` - View bookings
- `bookings.write` - Manage bookings
- `users.read` - View users
- `users.write` - Manage users
- `hotels.read` - View hotels
- `hotels.write` - Manage hotels
- `rooms.read` - View rooms
- `rooms.write` - Manage rooms
- `admin` - Administrative access

## Business Rules

### Hotel Management
- Each hotel must have a unique CNPJ
- Hotels can be activated/deactivated
- Hotel settings include timezone, currency, and language
- Policies define check-in/out times and cancellation rules

### User Management
- Users must have unique email addresses
- Passwords are hashed using bcrypt
- Users can be assigned to multiple hotels with different roles
- User permissions are inherited from roles

### Room Management
- Room numbers must be unique within a hotel
- Rooms can be activated/deactivated
- Room pricing and capacity are configurable
- Amenities and images are stored as arrays

## Observability

### Metrics (Prometheus)
- HTTP request count and duration
- Hotel operations counter
- User operations counter
- Room operations counter
- Role operations counter
- Kafka events counter
- Database connections
- Redis connections

### Tracing (Jaeger)
- Distributed tracing across requests
- Database query tracing
- Kafka event tracing
- User operation tracing

### Logging
- Structured JSON logs
- Request/response logging
- User operation logs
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
docker build -t hotel-management-service .

# Run container
docker run -p 4006:4006 \
  -e DATABASE_URL="postgresql://..." \
  -e REDIS_URL="redis://..." \
  -e KAFKA_BROKER="localhost:9092" \
  hotel-management-service
```

## Sample Data

After running the seed script, these sample data are available:

- **Hotel**: Hotel CheckIn Express (São Paulo/SP)
- **Rooms**: 3 rooms (101, 102, 201) with different types and prices
- **Users**: Admin, Manager, and Receptionist users
- **Roles**: Admin, Manager, Receptionist roles
- **Permissions**: 9 granular permissions

## API Documentation

Once the service is running, visit:
- **Swagger UI**: http://localhost:4006/api/docs
- **Health Check**: http://localhost:4006/health
- **Metrics**: http://localhost:4006/metrics

## Security Considerations

- **Password Hashing**: All passwords hashed with bcrypt
- **JWT Authentication**: Token-based authentication
- **Role-Based Access**: Granular permission system
- **Input Validation**: All inputs validated with class-validator
- **Audit Trail**: Complete operation history maintained
- **Rate Limiting**: Implemented at API level

## Contributing

1. Follow the established code style
2. Write tests for new features
3. Update documentation
4. Ensure all tests pass
5. Follow conventional commit messages

## License

Private - Hotel Portal Project
