# Notification Service

Notification Management Microservice for Hotel Portal.

## Overview

This service handles all notification operations including email, SMS, WhatsApp, and push notifications. It provides a comprehensive notification system with templates, providers, campaigns, and analytics.

## Features

- 📧 **Multi-Channel Notifications**: Email, SMS, WhatsApp, Push notifications
- 📝 **Template System**: Dynamic templates with variable substitution
- 🔧 **Provider Management**: Multiple providers per channel with failover
- 📊 **Campaign Management**: Bulk notification campaigns
- 👤 **User Preferences**: Personalized notification preferences
- 📈 **Analytics & Reporting**: Delivery metrics and performance tracking
- 🔄 **Queue System**: Reliable delivery with retry logic
- 📱 **Real-time Updates**: WebSocket events for live notifications
- 🎯 **Targeting**: User segmentation and targeting
- 📅 **Scheduling**: Scheduled and delayed notifications
- 🔍 **Tracking**: Delivery, read, and engagement tracking
- 🛡️ **Idempotency**: Prevents duplicate notifications
- 📊 **Observability**: Comprehensive logging, metrics, and tracing
- 🏥 **Health Checks**: Service health monitoring
- 🚨 **Audit Trail**: Complete notification history

## Tech Stack

- **Framework**: NestJS
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis
- **Event Streaming**: Kafka
- **Real-time**: WebSocket
- **Email**: MailerSend
- **SMS**: Twilio
- **WhatsApp**: whatsapp-web.js
- **Push**: Firebase
- **Queue**: Bull (Redis-based)
- **Templates**: Handlebars
- **Validation**: class-validator
- **Documentation**: Swagger/OpenAPI
- **Observability**: OpenTelemetry, Prometheus, Winston

## API Endpoints

### Notifications

- `POST /api/v1/notifications` - Create new notification
- `GET /api/v1/notifications` - Get all notifications (with filters)
- `GET /api/v1/notifications/:id` - Get notification by ID
- `PUT /api/v1/notifications/:id` - Update notification
- `DELETE /api/v1/notifications/:id` - Delete notification
- `POST /api/v1/notifications/send` - Send notification immediately
- `POST /api/v1/notifications/schedule` - Schedule notification
- `POST /api/v1/notifications/cancel` - Cancel scheduled notification
- `GET /api/v1/notifications/recipient/:recipientId` - Get notifications by recipient
- `GET /api/v1/notifications/status/:status` - Get notifications by status
- `POST /api/v1/notifications/:id/retry` - Retry failed notification
- `POST /api/v1/notifications/:id/mark-read` - Mark notification as read

### Templates

- `POST /api/v1/templates` - Create new template
- `GET /api/v1/templates` - Get all templates
- `GET /api/v1/templates/:id` - Get template by ID
- `PUT /api/v1/templates/:id` - Update template
- `DELETE /api/v1/templates/:id` - Delete template
- `POST /api/v1/templates/:id/test` - Test template
- `POST /api/v1/templates/:id/validate` - Validate template
- `GET /api/v1/templates/type/:type` - Get templates by type
- `GET /api/v1/templates/active` - Get active templates

### Providers

- `POST /api/v1/providers` - Create new provider
- `GET /api/v1/providers` - Get all providers
- `GET /api/v1/providers/:id` - Get provider by ID
- `PUT /api/v1/providers/:id` - Update provider
- `DELETE /api/v1/providers/:id` - Delete provider
- `POST /api/v1/providers/:id/test` - Test provider
- `POST /api/v1/providers/:id/activate` - Activate provider
- `POST /api/v1/providers/:id/deactivate` - Deactivate provider
- `GET /api/v1/providers/type/:type` - Get providers by type
- `GET /api/v1/providers/active` - Get active providers

### Campaigns

- `POST /api/v1/campaigns` - Create new campaign
- `GET /api/v1/campaigns` - Get all campaigns
- `GET /api/v1/campaigns/:id` - Get campaign by ID
- `PUT /api/v1/campaigns/:id` - Update campaign
- `DELETE /api/v1/campaigns/:id` - Delete campaign
- `POST /api/v1/campaigns/:id/start` - Start campaign
- `POST /api/v1/campaigns/:id/pause` - Pause campaign
- `POST /api/v1/campaigns/:id/resume` - Resume campaign
- `POST /api/v1/campaigns/:id/cancel` - Cancel campaign
- `GET /api/v1/campaigns/:id/status` - Get campaign status
- `GET /api/v1/campaigns/:id/metrics` - Get campaign metrics

### Preferences

- `POST /api/v1/preferences` - Create new preference
- `GET /api/v1/preferences` - Get all preferences
- `GET /api/v1/preferences/:id` - Get preference by ID
- `PUT /api/v1/preferences/:id` - Update preference
- `DELETE /api/v1/preferences/:id` - Delete preference
- `GET /api/v1/preferences/user/:userId` - Get preferences by user
- `GET /api/v1/preferences/user/:userId/type/:type` - Get preferences by user and type
- `POST /api/v1/preferences/bulk-update` - Bulk update preferences

### Analytics

- `GET /api/v1/analytics` - Get analytics data
- `GET /api/v1/analytics/daily` - Get daily analytics
- `GET /api/v1/analytics/weekly` - Get weekly analytics
- `GET /api/v1/analytics/monthly` - Get monthly analytics
- `GET /api/v1/analytics/type/:type` - Get analytics by type
- `GET /api/v1/analytics/channel/:channel` - Get analytics by channel
- `GET /api/v1/analytics/performance` - Get performance metrics
- `GET /api/v1/analytics/engagement` - Get engagement metrics

### System

- `GET /health` - Health check
- `GET /metrics` - Prometheus metrics
- `GET /api/docs` - Swagger documentation

## Environment Variables

Copy `env.example` to `.env` and configure:

```bash
# Server Configuration
NODE_ENV=development
PORT=4005

# Database
DATABASE_URL=postgresql://notification_user:notification_password@localhost:5439/notification_db?schema=public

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
COMMUNICATION_SERVICE_URL=http://localhost:4008

# Observability
JAEGER_ENDPOINT=http://localhost:14268/api/traces

# CORS
FRONTEND_URL=http://localhost:3001
BASE_URL=http://localhost:4005

# Email Configuration (MailerSend)
MAILERSEND_API_KEY=your_mailersend_api_key
MAILERSEND_FROM_EMAIL=noreply@checkinexpress.com
MAILERSEND_FROM_NAME=CheckIn Express
MAILERSEND_BASE_URL=https://api.mailersend.com/v1

# SMS Configuration (Twilio)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890
TWILIO_MESSAGING_SERVICE_SID=your_messaging_service_sid

# WhatsApp Configuration
WHATSAPP_SESSION_PATH=/app/whatsapp-sessions
WHATSAPP_QR_CODE_PATH=/app/qr-codes
WHATSAPP_WEB_VERSION=2.2412.54

# Push Notification Configuration (Firebase)
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_PRIVATE_KEY=your_firebase_private_key
FIREBASE_CLIENT_EMAIL=your_firebase_client_email
FIREBASE_DATABASE_URL=https://your_project.firebaseio.com

# Queue Configuration
QUEUE_REDIS_URL=redis://localhost:6379
QUEUE_CONCURRENCY=5
QUEUE_MAX_ATTEMPTS=3
QUEUE_BACKOFF_DELAY=5000

# Rate Limiting
RATE_LIMIT_TTL=60
RATE_LIMIT_MAX=100

# Template Configuration
TEMPLATE_CACHE_TTL=3600
TEMPLATE_CACHE_MAX_SIZE=1000

# Analytics Configuration
ANALYTICS_BATCH_SIZE=100
ANALYTICS_FLUSH_INTERVAL=30000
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
docker-compose up notification-service --build
```

## Database Schema

### Notification Templates Table
- `id` (UUID, Primary Key)
- `name` (String, Unique)
- `type` (Enum: EMAIL, SMS, PUSH, WHATSAPP, IN_APP, SYSTEM)
- `subject` (String, Optional)
- `content` (String)
- `variables` (String Array)
- `isActive` (Boolean)
- `metadata` (JSON)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Notifications Table
- `id` (UUID, Primary Key)
- `templateId` (UUID, Foreign Key, Optional)
- `recipientId` (String)
- `recipientType` (Enum: USER, GUEST, STAFF, SYSTEM, ADMIN)
- `type` (Enum: EMAIL, SMS, PUSH, WHATSAPP, IN_APP, SYSTEM)
- `channel` (Enum: EMAIL, SMS, PUSH, WHATSAPP, IN_APP, SYSTEM, PORTAL)
- `subject` (String, Optional)
- `content` (String)
- `status` (Enum: PENDING, QUEUED, SENDING, SENT, DELIVERED, READ, FAILED, CANCELLED, EXPIRED)
- `priority` (Enum: LOW, MEDIUM, HIGH, URGENT, CRITICAL)
- `scheduledAt` (DateTime, Optional)
- `sentAt` (DateTime, Optional)
- `deliveredAt` (DateTime, Optional)
- `readAt` (DateTime, Optional)
- `failedAt` (DateTime, Optional)
- `retryCount` (Int)
- `maxRetries` (Int)
- `errorMessage` (String, Optional)
- `metadata` (JSON)
- `idempotencyKey` (String, Unique)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Notification Providers Table
- `id` (UUID, Primary Key)
- `name` (String, Unique)
- `type` (Enum: EMAIL, SMS, PUSH, WHATSAPP, IN_APP, SYSTEM)
- `isActive` (Boolean)
- `config` (JSON)
- `priority` (Int)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Notification Campaigns Table
- `id` (UUID, Primary Key)
- `name` (String)
- `description` (String, Optional)
- `templateId` (UUID, Foreign Key)
- `targetType` (Enum: USER, GUEST, STAFF, SYSTEM, ADMIN)
- `targetIds` (String Array)
- `status` (Enum: DRAFT, SCHEDULED, RUNNING, COMPLETED, CANCELLED, FAILED)
- `scheduledAt` (DateTime, Optional)
- `startedAt` (DateTime, Optional)
- `completedAt` (DateTime, Optional)
- `totalSent` (Int)
- `totalFailed` (Int)
- `metadata` (JSON)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Notification Preferences Table
- `id` (UUID, Primary Key)
- `userId` (String)
- `userType` (Enum: USER, GUEST, STAFF, SYSTEM, ADMIN)
- `type` (Enum: EMAIL, SMS, PUSH, WHATSAPP, IN_APP, SYSTEM)
- `channel` (Enum: EMAIL, SMS, PUSH, WHATSAPP, IN_APP, SYSTEM, PORTAL)
- `isEnabled` (Boolean)
- `config` (JSON)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Notification Analytics Table
- `id` (UUID, Primary Key)
- `date` (Date)
- `type` (Enum: EMAIL, SMS, PUSH, WHATSAPP, IN_APP, SYSTEM)
- `channel` (Enum: EMAIL, SMS, PUSH, WHATSAPP, IN_APP, SYSTEM, PORTAL)
- `totalSent` (Int)
- `totalDelivered` (Int)
- `totalRead` (Int)
- `totalFailed` (Int)
- `avgDeliveryTime` (Int)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

## Event Streaming

### Published Events

- `notification.created.v1` - New notification created
- `notification.sent.v1` - Notification sent
- `notification.delivered.v1` - Notification delivered
- `notification.read.v1` - Notification read
- `notification.failed.v1` - Notification failed
- `template.created.v1` - Template created
- `template.updated.v1` - Template updated
- `template.deleted.v1` - Template deleted
- `provider.created.v1` - Provider created
- `provider.updated.v1` - Provider updated
- `campaign.created.v1` - Campaign created
- `campaign.started.v1` - Campaign started
- `campaign.completed.v1` - Campaign completed
- `preference.updated.v1` - Preference updated
- `analytics.updated.v1` - Analytics updated
- `system.alert.v1` - System alert
- `queue.processed.v1` - Queue item processed
- `queue.failed.v1` - Queue item failed

### WebSocket Events

- `notification-created`, `notification-sent`, `notification-delivered`, `notification-read`, `notification-failed`
- `template-created`, `template-updated`, `template-deleted`
- `provider-created`, `provider-updated`
- `campaign-created`, `campaign-started`, `campaign-completed`
- `preference-updated`
- `analytics-updated`
- `system-alert`
- `queue-processed`, `queue-failed`
- `dashboard-update`, `system-notification`
- `notification-status-update`, `notification-priority-update`
- `user-notification`, `channel-notification`, `template-notification`, `campaign-notification`
- `analytics-update`, `performance-metrics`
- `error-notification`, `success-notification`, `warning-notification`, `info-notification`

## Notification Channels

### Supported Channels

1. **Email**: Rich HTML emails via MailerSend
2. **SMS**: Text messages via Twilio
3. **WhatsApp**: Messages via WhatsApp Business API
4. **Push**: Mobile push notifications via Firebase
5. **In-App**: In-application notifications
6. **System**: Internal system notifications

### Channel Features

- **Email**: HTML templates, attachments, delivery tracking, read receipts
- **SMS**: Text messages, delivery confirmations, character limits
- **WhatsApp**: Rich media, quick replies, delivery status
- **Push**: Rich notifications, deep linking, badge updates
- **In-App**: Real-time notifications, user preferences
- **System**: Internal alerts, system status updates

## Template System

### Template Variables

Templates support variable substitution using Handlebars syntax:

```handlebars
<h2>Bem-vindo, {{guest.name}}!</h2>
<p>Sua reserva {{booking.id}} está confirmada.</p>
<p>Check-in: {{booking.checkIn}}</p>
<p>Quarto: {{booking.roomNumber}}</p>
```

### Template Types

- **Email**: HTML templates with CSS styling
- **SMS**: Plain text templates with character limits
- **WhatsApp**: Rich text with emojis and formatting
- **Push**: Title and body with action buttons
- **In-App**: Structured notification content
- **System**: System message templates

## Provider Management

### Provider Types

1. **MailerSend**: Email delivery service
2. **Twilio**: SMS and voice services
3. **WhatsApp Web**: WhatsApp Business API
4. **Firebase**: Push notification service
5. **Custom**: Custom provider implementations

### Provider Features

- **Failover**: Automatic failover to backup providers
- **Load Balancing**: Distribute load across multiple providers
- **Rate Limiting**: Respect provider rate limits
- **Retry Logic**: Automatic retry with exponential backoff
- **Health Checks**: Monitor provider health and availability
- **Configuration**: Provider-specific configuration management

## Campaign Management

### Campaign Types

- **Bulk**: Send to multiple recipients
- **Scheduled**: Send at specific time
- **Triggered**: Send based on events
- **A/B Testing**: Test different templates
- **Segmented**: Send to specific user segments

### Campaign Features

- **Targeting**: User segmentation and targeting
- **Scheduling**: Time-based campaign execution
- **Throttling**: Control sending rate
- **Monitoring**: Real-time campaign progress
- **Analytics**: Campaign performance metrics
- **Pause/Resume**: Control campaign execution

## User Preferences

### Preference Types

- **Channel Preferences**: Enable/disable specific channels
- **Frequency Settings**: Control notification frequency
- **Quiet Hours**: Set quiet hours for notifications
- **Content Preferences**: Filter notification content
- **Language Preferences**: Set notification language
- **Delivery Preferences**: Set delivery preferences

### Preference Features

- **Granular Control**: Fine-grained preference settings
- **Inheritance**: Default preferences with user overrides
- **Validation**: Validate preference settings
- **Bulk Updates**: Update preferences for multiple users
- **Audit Trail**: Track preference changes
- **Compliance**: Ensure compliance with regulations

## Analytics & Reporting

### Metrics Tracked

- **Delivery Metrics**: Sent, delivered, failed rates
- **Engagement Metrics**: Open, click, read rates
- **Performance Metrics**: Response times, throughput
- **Channel Metrics**: Per-channel performance
- **Template Metrics**: Template effectiveness
- **Campaign Metrics**: Campaign performance
- **User Metrics**: User engagement patterns

### Reporting Features

- **Real-time Dashboards**: Live metrics and KPIs
- **Historical Reports**: Historical performance data
- **Custom Reports**: Customizable report generation
- **Export Options**: Export data in various formats
- **Scheduled Reports**: Automated report generation
- **Alerting**: Set up alerts for key metrics

## Queue System

### Queue Features

- **Priority Queues**: Different priority levels
- **Retry Logic**: Automatic retry with backoff
- **Dead Letter Queue**: Handle failed messages
- **Rate Limiting**: Control processing rate
- **Monitoring**: Queue health and performance
- **Scaling**: Horizontal scaling support

### Queue Types

- **High Priority**: Critical notifications
- **Normal Priority**: Standard notifications
- **Low Priority**: Non-urgent notifications
- **Bulk**: Bulk notification processing
- **Scheduled**: Scheduled notification processing

## Business Rules

### Notification Rules
- Each notification must have a recipient and type
- Templates are required for structured notifications
- Providers must be active and healthy
- User preferences must be respected
- Rate limits must be enforced

### Delivery Rules
- Notifications are queued for reliable delivery
- Retry logic handles temporary failures
- Dead letter queue handles permanent failures
- Delivery confirmations are tracked
- Read receipts are optional

### Campaign Rules
- Campaigns must have valid targets
- Templates must be active and valid
- Scheduling must be in the future
- Throttling prevents overwhelming providers
- Monitoring ensures campaign health

## Observability

### Metrics (Prometheus)
- HTTP request count and duration
- Notification operations counter
- Template operations counter
- Provider operations counter
- Campaign operations counter
- Preference operations counter
- Analytics operations counter
- Active notifications gauge
- Notification delivery time histogram
- Notification success rate gauge
- Queue size and processing time
- Provider-specific metrics
- Template usage metrics
- Campaign metrics
- User engagement metrics
- System health metrics

### Tracing (Jaeger)
- Distributed tracing across requests
- Database query tracing
- Kafka event tracing
- Notification processing tracing
- Provider delivery tracing
- Campaign execution tracing

### Logging
- Structured JSON logs
- Request/response logging
- Notification processing logs
- Provider delivery logs
- Campaign execution logs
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
docker build -t notification-service .

# Run container
docker run -p 4005:4005 \
  -e DATABASE_URL="postgresql://..." \
  -e REDIS_URL="redis://..." \
  -e KAFKA_BROKER="localhost:9092" \
  -e MAILERSEND_API_KEY="your_api_key" \
  -e TWILIO_ACCOUNT_SID="your_sid" \
  -e TWILIO_AUTH_TOKEN="your_token" \
  notification-service
```

## Sample Data

After running the seed script, these sample data are available:

- **Notification Templates**: 10 templates for different scenarios
- **Notification Providers**: 4 providers (MailerSend, Twilio, WhatsApp Web, Firebase)
- **Notification Preferences**: 4 preferences for sample guest
- **Sample Notifications**: 5 notifications across different channels
- **Notification Logs**: 3 logs tracking notification actions
- **Notification Analytics**: 4 analytics entries for daily metrics

## API Documentation

Once the service is running, visit:
- **Swagger UI**: http://localhost:4005/api/docs
- **Health Check**: http://localhost:4005/health
- **Metrics**: http://localhost:4005/metrics

## Security Considerations

- **Input Validation**: All inputs validated with class-validator
- **Idempotency**: Prevents duplicate notifications
- **Rate Limiting**: Prevents abuse and respects provider limits
- **Audit Trail**: Complete notification history maintained
- **Data Privacy**: Sensitive notification data protected
- **Provider Security**: Secure integration with external services
- **Template Security**: Safe template rendering with sandboxing

## Contributing

1. Follow the established code style
2. Write tests for new features
3. Update documentation
4. Ensure all tests pass
5. Follow conventional commit messages

## License

Private - Hotel Portal Project
