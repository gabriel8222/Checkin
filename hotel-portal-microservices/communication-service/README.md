# Communication Service

Communication Management Microservice for Hotel Portal.

## Overview

This service handles communication between hotel guests and staff, including ticket management, messaging, notifications, and multi-channel support. It provides comprehensive communication capabilities with real-time updates via WebSocket and event streaming via Kafka.

## Features

- 🎫 **Ticket Management**: Create, track, and manage support tickets
- 💬 **Multi-Channel Messaging**: Portal, WhatsApp, Email, SMS communication
- 📧 **Notification System**: Automated notifications with templates
- 🔔 **Real-time Updates**: WebSocket events for live communication
- 📊 **Ticket Analytics**: Status tracking, response times, and metrics
- 🏷️ **Categorization**: Organize tickets by type and priority
- 👥 **Assignment System**: Route tickets to appropriate staff members
- 📱 **WhatsApp Integration**: Direct messaging via WhatsApp
- 📧 **Email Integration**: MailerSend integration for email notifications
- 📱 **SMS Integration**: Twilio integration for SMS notifications
- 🔄 **Event Streaming**: Kafka integration for inter-service communication
- 📈 **Observability**: Comprehensive logging, metrics, and tracing
- 🛡️ **Idempotency**: Prevents duplicate operations
- 🔍 **Health Checks**: Service health monitoring
- 🚨 **Audit Trail**: Complete communication history

## Tech Stack

- **Framework**: NestJS
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis
- **Event Streaming**: Kafka
- **Real-time**: WebSocket
- **Email**: MailerSend
- **WhatsApp**: whatsapp-web.js
- **SMS**: Twilio
- **Validation**: class-validator
- **Documentation**: Swagger/OpenAPI
- **Observability**: OpenTelemetry, Prometheus, Winston

## API Endpoints

### Tickets

- `POST /api/v1/tickets` - Create new ticket
- `GET /api/v1/tickets` - Get all tickets (with filters)
- `GET /api/v1/tickets/:id` - Get ticket by ID
- `PUT /api/v1/tickets/:id` - Update ticket
- `DELETE /api/v1/tickets/:id` - Delete ticket
- `PATCH /api/v1/tickets/:id/assign` - Assign ticket to staff
- `PATCH /api/v1/tickets/:id/resolve` - Resolve ticket
- `PATCH /api/v1/tickets/:id/close` - Close ticket
- `GET /api/v1/tickets/guest/:guestId` - Get tickets by guest
- `GET /api/v1/tickets/booking/:bookingId` - Get tickets by booking
- `GET /api/v1/tickets/staff/:staffId` - Get tickets assigned to staff

### Messages

- `POST /api/v1/messages` - Send new message
- `GET /api/v1/messages` - Get all messages (with filters)
- `GET /api/v1/messages/:id` - Get message by ID
- `PUT /api/v1/messages/:id` - Update message
- `DELETE /api/v1/messages/:id` - Delete message
- `PATCH /api/v1/messages/:id/read` - Mark message as read
- `GET /api/v1/messages/ticket/:ticketId` - Get messages by ticket
- `POST /api/v1/messages/whatsapp` - Send WhatsApp message
- `POST /api/v1/messages/email` - Send email message
- `POST /api/v1/messages/sms` - Send SMS message

### Channels

- `GET /api/v1/channels` - Get all communication channels
- `GET /api/v1/channels/:id` - Get channel by ID
- `PUT /api/v1/channels/:id` - Update channel configuration
- `PATCH /api/v1/channels/:id/activate` - Activate channel
- `PATCH /api/v1/channels/:id/deactivate` - Deactivate channel

### Templates

- `POST /api/v1/templates` - Create new notification template
- `GET /api/v1/templates` - Get all templates
- `GET /api/v1/templates/:id` - Get template by ID
- `PUT /api/v1/templates/:id` - Update template
- `DELETE /api/v1/templates/:id` - Delete template
- `POST /api/v1/templates/:id/test` - Test template

### Notifications

- `POST /api/v1/notifications/send` - Send notification
- `GET /api/v1/notifications` - Get notification logs
- `GET /api/v1/notifications/:id` - Get notification by ID
- `GET /api/v1/notifications/ticket/:ticketId` - Get notifications by ticket

### System

- `GET /health` - Health check
- `GET /metrics` - Prometheus metrics
- `GET /api/docs` - Swagger documentation

## Environment Variables

Copy `env.example` to `.env` and configure:

```bash
# Server Configuration
NODE_ENV=development
PORT=4008

# Database
DATABASE_URL=postgresql://communication_user:communication_password@localhost:5438/communication_db?schema=public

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
CONSUMPTION_SERVICE_URL=http://localhost:4007

# Observability
JAEGER_ENDPOINT=http://localhost:14268/api/traces

# CORS
FRONTEND_URL=http://localhost:3001
BASE_URL=http://localhost:4008

# Email Configuration (MailerSend)
MAILERSEND_API_KEY=your_mailersend_api_key
MAILERSEND_FROM_EMAIL=noreply@checkinexpress.com
MAILERSEND_FROM_NAME=CheckIn Express

# WhatsApp Configuration
WHATSAPP_SESSION_PATH=/app/whatsapp-sessions
WHATSAPP_QR_CODE_PATH=/app/qr-codes

# SMS Configuration (Twilio)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890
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
docker-compose up communication-service --build
```

## Database Schema

### Tickets Table
- `id` (UUID, Primary Key)
- `hotelId` (String)
- `guestId` (String)
- `bookingId` (UUID, Foreign Key, Optional)
- `subject` (String)
- `description` (String)
- `category` (Enum: SERVICE, MAINTENANCE, BILLING, TECHNICAL, COMPLAINT, COMPLIMENT, OTHER)
- `priority` (Enum: LOW, MEDIUM, HIGH, URGENT)
- `status` (Enum: OPEN, IN_PROGRESS, WAITING_FOR_GUEST, WAITING_FOR_STAFF, RESOLVED, CLOSED, CANCELLED)
- `assignedTo` (String, Optional)
- `assignedAt` (DateTime, Optional)
- `resolvedAt` (DateTime, Optional)
- `closedAt` (DateTime, Optional)
- `tags` (String Array)
- `metadata` (JSON)
- `idempotencyKey` (String, Unique)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Messages Table
- `id` (UUID, Primary Key)
- `ticketId` (UUID, Foreign Key)
- `senderId` (String)
- `senderType` (Enum: GUEST, HOTEL_STAFF, SYSTEM)
- `content` (String)
- `messageType` (Enum: TEXT, IMAGE, FILE, AUDIO, VIDEO, LOCATION, CONTACT)
- `channel` (Enum: PORTAL, WHATSAPP, EMAIL, SMS, PHONE, SYSTEM)
- `isRead` (Boolean)
- `readAt` (DateTime, Optional)
- `metadata` (JSON)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Communication Channels Table
- `id` (UUID, Primary Key)
- `name` (String, Unique)
- `displayName` (String)
- `type` (Enum: PORTAL, WHATSAPP, EMAIL, SMS, PHONE, SYSTEM)
- `isActive` (Boolean)
- `config` (JSON)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Notification Templates Table
- `id` (UUID, Primary Key)
- `name` (String, Unique)
- `type` (String)
- `subject` (String, Optional)
- `content` (String)
- `variables` (String Array)
- `isActive` (Boolean)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Notification Logs Table
- `id` (UUID, Primary Key)
- `ticketId` (UUID, Foreign Key, Optional)
- `recipientId` (String)
- `type` (String)
- `subject` (String, Optional)
- `content` (String)
- `status` (String)
- `sentAt` (DateTime, Optional)
- `errorMessage` (String, Optional)
- `metadata` (JSON)
- `createdAt` (DateTime)

### Ticket History Table
- `id` (UUID, Primary Key)
- `ticketId` (UUID, Foreign Key)
- `action` (String)
- `oldValue` (String, Optional)
- `newValue` (String, Optional)
- `performedBy` (String)
- `performedAt` (DateTime)
- `notes` (String, Optional)

## Event Streaming

### Published Events

- `ticket.created.v1` - New ticket created
- `ticket.updated.v1` - Ticket updated
- `ticket.assigned.v1` - Ticket assigned to staff
- `ticket.resolved.v1` - Ticket resolved
- `ticket.closed.v1` - Ticket closed
- `message.sent.v1` - Message sent
- `message.read.v1` - Message read
- `notification.sent.v1` - Notification sent
- `notification.failed.v1` - Notification failed
- `channel.message.v1` - Channel message sent
- `whatsapp.message.received.v1` - WhatsApp message received
- `whatsapp.message.sent.v1` - WhatsApp message sent
- `email.sent.v1` - Email sent
- `email.failed.v1` - Email failed
- `template.created.v1` - Template created
- `template.updated.v1` - Template updated
- `system.alert.v1` - System alert

### WebSocket Events

- `ticket-created`, `ticket-updated`, `ticket-assigned`, `ticket-resolved`, `ticket-closed`
- `message-sent`, `message-read`
- `notification-sent`, `notification-failed`
- `channel-portal-message`, `channel-whatsapp-message`, `channel-email-message`, `channel-sms-message`
- `whatsapp-message-received`, `whatsapp-message-sent`
- `email-sent`, `email-failed`
- `template-created`, `template-updated`
- `system-alert`
- `dashboard-update`, `system-notification`
- `ticket-status-update`, `ticket-priority-update`, `ticket-assignment-update`

## Communication Channels

### Supported Channels

1. **Portal**: Web-based communication through the hotel portal
2. **WhatsApp**: Direct messaging via WhatsApp Business API
3. **Email**: Email notifications via MailerSend
4. **SMS**: SMS notifications via Twilio
5. **Phone**: Voice call integration (future)
6. **System**: Automated system messages

### Channel Features

- **Portal**: Full ticket management, file attachments, real-time chat
- **WhatsApp**: Text messages, media sharing, quick responses
- **Email**: Rich HTML templates, attachments, delivery tracking
- **SMS**: Text notifications, delivery confirmations
- **System**: Automated notifications, status updates

## Ticket Categories

### Default Categories

1. **Service (SERVICE)**: General service requests
2. **Maintenance (MAINTENANCE)**: Technical issues and repairs
3. **Billing (BILLING)**: Payment and billing questions
4. **Technical (TECHNICAL)**: Technical support and issues
5. **Complaint (COMPLAINT)**: Guest complaints and issues
6. **Compliment (COMPLIMENT)**: Positive feedback and compliments
7. **Other (OTHER)**: Miscellaneous requests

### Ticket Priorities

- **Low (LOW)**: Non-urgent requests
- **Medium (MEDIUM)**: Standard requests
- **High (HIGH)**: Urgent requests
- **Urgent (URGENT)**: Critical issues requiring immediate attention

### Ticket Status

- **Open (OPEN)**: Newly created ticket
- **In Progress (IN_PROGRESS)**: Being worked on by staff
- **Waiting for Guest (WAITING_FOR_GUEST)**: Awaiting guest response
- **Waiting for Staff (WAITING_FOR_STAFF)**: Awaiting staff response
- **Resolved (RESOLVED)**: Issue resolved, awaiting confirmation
- **Closed (CLOSED)**: Ticket closed and confirmed
- **Cancelled (CANCELLED)**: Ticket cancelled

## Business Rules

### Ticket Management
- Each ticket must be linked to a guest and optionally to a booking
- Tickets can be categorized by type and prioritized
- Staff assignment is automatic based on category and availability
- Ticket history tracks all changes and actions

### Message Management
- Messages are threaded by ticket
- Support for multiple message types (text, image, file, etc.)
- Read receipts and delivery confirmations
- Message metadata includes channel-specific information

### Notification System
- Templates support variable substitution
- Notifications can be sent via multiple channels
- Delivery tracking and failure handling
- Retry logic for failed notifications

## Observability

### Metrics (Prometheus)
- HTTP request count and duration
- Ticket operations counter
- Message operations counter
- Notification operations counter
- Channel operations counter
- Template operations counter
- Active tickets gauge
- Message response time histogram
- Kafka events counter
- Database connections
- Redis connections

### Tracing (Jaeger)
- Distributed tracing across requests
- Database query tracing
- Kafka event tracing
- Message processing tracing
- Notification delivery tracing

### Logging
- Structured JSON logs
- Request/response logging
- Message processing logs
- Notification delivery logs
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
docker build -t communication-service .

# Run container
docker run -p 4008:4008 \
  -e DATABASE_URL="postgresql://..." \
  -e REDIS_URL="redis://..." \
  -e KAFKA_BROKER="localhost:9092" \
  -e MAILERSEND_API_KEY="your_api_key" \
  -e TWILIO_ACCOUNT_SID="your_sid" \
  -e TWILIO_AUTH_TOKEN="your_token" \
  communication-service
```

## Sample Data

After running the seed script, these sample data are available:

- **Communication Channels**: 4 channels (Portal, WhatsApp, Email, SMS)
- **Notification Templates**: 5 templates for different scenarios
- **Sample Guest**: João Silva with contact information
- **Sample Booking**: Test booking with check-in/out dates
- **Sample Tickets**: 3 tickets with different categories and statuses
- **Sample Messages**: 7 messages across different channels
- **Ticket History**: 3 history entries tracking ticket actions

## API Documentation

Once the service is running, visit:
- **Swagger UI**: http://localhost:4008/api/docs
- **Health Check**: http://localhost:4008/health
- **Metrics**: http://localhost:4008/metrics

## Security Considerations

- **Input Validation**: All inputs validated with class-validator
- **Idempotency**: Prevents duplicate ticket/message creation
- **Audit Trail**: Complete communication history maintained
- **Rate Limiting**: Implemented at API level
- **Data Privacy**: Sensitive communication data protected
- **Channel Security**: Secure integration with external services

## Contributing

1. Follow the established code style
2. Write tests for new features
3. Update documentation
4. Ensure all tests pass
5. Follow conventional commit messages

## License

Private - Hotel Portal Project
