# Consumption Service

Consumption Management Microservice for Hotel Portal.

## Overview

This service handles consumption management for hotel guests, including food, beverages, services, laundry, and minibar items. It provides comprehensive consumption tracking, categorization, pricing, and reporting capabilities with real-time updates via WebSocket and event streaming via Kafka.

## Features

- 🍽️ **Consumption Management**: Track guest consumptions across all categories
- 📊 **Category Management**: Organize consumptions by type (food, beverage, service, etc.)
- 🛍️ **Item Management**: Manage consumable items with pricing and metadata
- 📋 **Template System**: Pre-defined consumption templates for quick ordering
- 📈 **Reporting**: Generate consumption reports and analytics
- 🔄 **Event Streaming**: Kafka integration for inter-service communication
- 📊 **Real-time Updates**: WebSocket events for live updates
- 📈 **Observability**: Comprehensive logging, metrics, and tracing
- 🛡️ **Idempotency**: Prevents duplicate operations
- 🔍 **Health Checks**: Service health monitoring
- 🚨 **Audit Trail**: Complete consumption history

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

### Consumptions

- `POST /api/v1/consumptions` - Create new consumption
- `GET /api/v1/consumptions` - Get all consumptions (with filters)
- `GET /api/v1/consumptions/:id` - Get consumption by ID
- `PUT /api/v1/consumptions/:id` - Update consumption
- `DELETE /api/v1/consumptions/:id` - Delete consumption
- `PATCH /api/v1/consumptions/:id/confirm` - Confirm consumption
- `PATCH /api/v1/consumptions/:id/cancel` - Cancel consumption
- `GET /api/v1/consumptions/booking/:bookingId` - Get consumptions by booking
- `GET /api/v1/consumptions/guest/:guestId` - Get consumptions by guest

### Categories

- `POST /api/v1/categories` - Create new category
- `GET /api/v1/categories` - Get all categories
- `GET /api/v1/categories/:id` - Get category by ID
- `PUT /api/v1/categories/:id` - Update category
- `DELETE /api/v1/categories/:id` - Delete category
- `PATCH /api/v1/categories/:id/activate` - Activate category
- `PATCH /api/v1/categories/:id/deactivate` - Deactivate category

### Items

- `POST /api/v1/items` - Create new item
- `GET /api/v1/items` - Get all items (with filters)
- `GET /api/v1/items/:id` - Get item by ID
- `PUT /api/v1/items/:id` - Update item
- `DELETE /api/v1/items/:id` - Delete item
- `PATCH /api/v1/items/:id/activate` - Activate item
- `PATCH /api/v1/items/:id/deactivate` - Deactivate item
- `GET /api/v1/items/category/:categoryId` - Get items by category

### Templates

- `POST /api/v1/templates` - Create new template
- `GET /api/v1/templates` - Get all templates
- `GET /api/v1/templates/:id` - Get template by ID
- `PUT /api/v1/templates/:id` - Update template
- `DELETE /api/v1/templates/:id` - Delete template
- `POST /api/v1/templates/:id/apply` - Apply template to create consumption

### Reports

- `POST /api/v1/reports/generate` - Generate consumption report
- `GET /api/v1/reports` - Get all reports
- `GET /api/v1/reports/:id` - Get report by ID
- `GET /api/v1/reports/booking/:bookingId` - Get reports by booking
- `GET /api/v1/reports/guest/:guestId` - Get reports by guest

### System

- `GET /health` - Health check
- `GET /metrics` - Prometheus metrics
- `GET /api/docs` - Swagger documentation

## Environment Variables

Copy `env.example` to `.env` and configure:

```bash
# Server Configuration
NODE_ENV=development
PORT=4007

# Database
DATABASE_URL=postgresql://consumption_user:consumption_password@localhost:5437/consumption_db?schema=public

# Redis Configuration
REDIS_URL=redis://localhost:6379

# Kafka Configuration
KAFKA_BROKER=localhost:9092

# Service URLs
AUTH_SERVICE_URL=http://localhost:4001
BOOKING_SERVICE_URL=http://localhost:4002
GUEST_SERVICE_URL=http://localhost:4003
PAYMENT_SERVICE_URL=http://localhost:4004
HOTEL_MANAGEMENT_SERVICE_URL=http://localhost:4006

# Observability
JAEGER_ENDPOINT=http://localhost:14268/api/traces

# CORS
FRONTEND_URL=http://localhost:3001
BASE_URL=http://localhost:4007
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
docker-compose up consumption-service --build
```

## Database Schema

### Consumptions Table
- `id` (UUID, Primary Key)
- `bookingId` (UUID, Foreign Key)
- `hotelId` (String)
- `guestId` (String)
- `itemId` (UUID, Foreign Key, Optional)
- `categoryId` (UUID, Foreign Key)
- `description` (String)
- `quantity` (Integer)
- `unitPrice` (Float)
- `totalPrice` (Float)
- `currency` (String)
- `status` (Enum: PENDING, CONFIRMED, CANCELLED, REFUNDED)
- `consumedAt` (DateTime)
- `registeredBy` (String)
- `notes` (String)
- `metadata` (JSON)
- `idempotencyKey` (String, Unique)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Categories Table
- `id` (UUID, Primary Key)
- `name` (String, Unique)
- `displayName` (String)
- `description` (String)
- `icon` (String)
- `color` (String)
- `isActive` (Boolean)
- `sortOrder` (Integer)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Items Table
- `id` (UUID, Primary Key)
- `categoryId` (UUID, Foreign Key)
- `name` (String)
- `description` (String)
- `unitPrice` (Float)
- `currency` (String)
- `unit` (String)
- `isActive` (Boolean)
- `sortOrder` (Integer)
- `metadata` (JSON)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Consumption Templates Table
- `id` (UUID, Primary Key)
- `name` (String)
- `description` (String)
- `categoryId` (UUID, Foreign Key)
- `itemId` (UUID, Foreign Key, Optional)
- `quantity` (Integer)
- `unitPrice` (Float)
- `isActive` (Boolean)
- `isDefault` (Boolean)
- `sortOrder` (Integer)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Consumption Reports Table
- `id` (UUID, Primary Key)
- `hotelId` (String)
- `bookingId` (UUID, Foreign Key, Optional)
- `guestId` (String, Optional)
- `categoryId` (UUID, Foreign Key, Optional)
- `dateFrom` (DateTime)
- `dateTo` (DateTime)
- `totalAmount` (Float)
- `totalQuantity` (Integer)
- `currency` (String)
- `reportType` (String)
- `generatedBy` (String)
- `metadata` (JSON)
- `createdAt` (DateTime)

## Event Streaming

### Published Events

- `consumption.created.v1` - New consumption created
- `consumption.updated.v1` - Consumption updated
- `consumption.cancelled.v1` - Consumption cancelled
- `consumption.confirmed.v1` - Consumption confirmed
- `category.created.v1` - New category created
- `category.updated.v1` - Category updated
- `item.created.v1` - New item created
- `item.updated.v1` - Item updated
- `booking.checkin.v1` - Guest checked in
- `booking.checkout.v1` - Guest checked out
- `consumption.report.generated.v1` - Report generated
- `consumption.template.created.v1` - Template created
- `system.alert.v1` - System alert

### WebSocket Events

- `consumption-created`, `consumption-updated`, `consumption-cancelled`, `consumption-confirmed`
- `category-created`, `category-updated`
- `item-created`, `item-updated`
- `booking-checkin`, `booking-checkout`
- `consumption-report-generated`
- `template-created`
- `system-alert`
- `dashboard-update`, `system-notification`

## Consumption Categories

### Default Categories

1. **Food (Alimentação)**: Meals, snacks, and food items
2. **Beverage (Bebidas)**: Drinks, juices, and beverages
3. **Service (Serviços)**: Hotel services like massage, cleaning
4. **Laundry (Lavanderia)**: Laundry and dry cleaning services
5. **Minibar (Minibar)**: Minibar items and snacks

### Consumption Status

- **PENDING**: Consumption created but not yet confirmed
- **CONFIRMED**: Consumption confirmed and ready for billing
- **CANCELLED**: Consumption cancelled by guest or staff
- **REFUNDED**: Consumption refunded

## Business Rules

### Consumption Management
- Each consumption must be linked to a booking
- Consumptions can be categorized by type
- Items can have metadata (ingredients, allergens, etc.)
- Pricing is configurable per item
- Quantities are tracked for inventory management

### Template System
- Templates allow quick creation of common consumptions
- Templates can be marked as default for easy access
- Templates can include multiple items and quantities

### Reporting
- Reports can be generated by date range, booking, guest, or category
- Reports include total amounts and quantities
- Reports can be exported in various formats

## Observability

### Metrics (Prometheus)
- HTTP request count and duration
- Consumption operations counter
- Category operations counter
- Item operations counter
- Report operations counter
- Consumption amounts histogram
- Kafka events counter
- Database connections
- Redis connections

### Tracing (Jaeger)
- Distributed tracing across requests
- Database query tracing
- Kafka event tracing
- Consumption operation tracing

### Logging
- Structured JSON logs
- Request/response logging
- Consumption operation logs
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
docker build -t consumption-service .

# Run container
docker run -p 4007:4007 \
  -e DATABASE_URL="postgresql://..." \
  -e REDIS_URL="redis://..." \
  -e KAFKA_BROKER="localhost:9092" \
  consumption-service
```

## Sample Data

After running the seed script, these sample data are available:

- **Categories**: 5 categories (Food, Beverage, Service, Laundry, Minibar)
- **Items**: 12 items across all categories with pricing and metadata
- **Templates**: 3 consumption templates for quick ordering
- **Sample Booking**: Test booking with sample consumptions
- **Sample Consumptions**: 3 consumptions with different statuses

## API Documentation

Once the service is running, visit:
- **Swagger UI**: http://localhost:4007/api/docs
- **Health Check**: http://localhost:4007/health
- **Metrics**: http://localhost:4007/metrics

## Security Considerations

- **Input Validation**: All inputs validated with class-validator
- **Idempotency**: Prevents duplicate consumption creation
- **Audit Trail**: Complete consumption history maintained
- **Rate Limiting**: Implemented at API level
- **Data Privacy**: Sensitive consumption data protected

## Contributing

1. Follow the established code style
2. Write tests for new features
3. Update documentation
4. Ensure all tests pass
5. Follow conventional commit messages

## License

Private - Hotel Portal Project
