# Guest Service

Guest Management Microservice for Hotel Portal.

## Overview

This service handles all guest-related operations including profile management, document verification, preferences, addresses, emergency contacts, loyalty programs, check-ins/check-outs, reviews, feedback, and activity tracking.

## Features

- 👤 **Guest Management**: Complete guest profile management
- 📄 **Document Management**: Document upload, verification, and management
- ⚙️ **Preference Management**: Personalized preferences by category
- 🏠 **Address Management**: Multiple addresses with verification
- 🚨 **Emergency Contacts**: Emergency contact management
- 🏆 **Loyalty Programs**: Loyalty program with tiers and points
- ✅ **Check-in/Check-out**: Check-in and check-out tracking
- ⭐ **Reviews & Feedback**: Review and feedback system
- 📊 **Activity Tracking**: Complete activity audit trail
- 🔐 **Session Management**: Session management with device tracking
- 🔒 **Verification System**: Multi-factor verification system
- 📱 **Real-time Updates**: WebSocket events for live updates
- 🎯 **Event Streaming**: Kafka events for system integration
- 📊 **Analytics**: Guest analytics and reporting
- 🛡️ **Security**: Comprehensive security and privacy controls
- 🏥 **Health Checks**: Service health monitoring
- 🚨 **Audit Trail**: Complete guest history tracking

## Tech Stack

- **Framework**: NestJS
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis
- **Event Streaming**: Kafka
- **Real-time**: WebSocket
- **File Processing**: Sharp, Jimp, PDF-lib, ExcelJS
- **QR Codes**: QRCode
- **Validation**: class-validator
- **Documentation**: Swagger/OpenAPI
- **Observability**: OpenTelemetry, Prometheus, Winston

## API Endpoints

### Guests

- `POST /api/v1/guests` - Create new guest
- `GET /api/v1/guests` - Get all guests (with filters)
- `GET /api/v1/guests/:id` - Get guest by ID
- `PUT /api/v1/guests/:id` - Update guest
- `DELETE /api/v1/guests/:id` - Delete guest
- `POST /api/v1/guests/:id/verify` - Verify guest
- `POST /api/v1/guests/:id/deactivate` - Deactivate guest
- `GET /api/v1/guests/search` - Search guests
- `GET /api/v1/guests/:id/export` - Export guest data
- `POST /api/v1/guests/import` - Import guest data

### Profiles

- `POST /api/v1/profiles` - Create guest profile
- `GET /api/v1/profiles/:guestId` - Get guest profile
- `PUT /api/v1/profiles/:guestId` - Update guest profile
- `DELETE /api/v1/profiles/:guestId` - Delete guest profile
- `POST /api/v1/profiles/:guestId/upload-image` - Upload profile image
- `GET /api/v1/profiles/:guestId/completion` - Get profile completion

### Documents

- `POST /api/v1/documents` - Upload document
- `GET /api/v1/documents` - Get all documents
- `GET /api/v1/documents/:id` - Get document by ID
- `PUT /api/v1/documents/:id` - Update document
- `DELETE /api/v1/documents/:id` - Delete document
- `POST /api/v1/documents/:id/verify` - Verify document
- `GET /api/v1/documents/guest/:guestId` - Get guest documents
- `GET /api/v1/documents/type/:type` - Get documents by type
- `POST /api/v1/documents/:id/download` - Download document

### Preferences

- `POST /api/v1/preferences` - Create preference
- `GET /api/v1/preferences` - Get all preferences
- `GET /api/v1/preferences/:id` - Get preference by ID
- `PUT /api/v1/preferences/:id` - Update preference
- `DELETE /api/v1/preferences/:id` - Delete preference
- `GET /api/v1/preferences/guest/:guestId` - Get guest preferences
- `GET /api/v1/preferences/category/:category` - Get preferences by category
- `POST /api/v1/preferences/bulk-update` - Bulk update preferences

### Addresses

- `POST /api/v1/addresses` - Create address
- `GET /api/v1/addresses` - Get all addresses
- `GET /api/v1/addresses/:id` - Get address by ID
- `PUT /api/v1/addresses/:id` - Update address
- `DELETE /api/v1/addresses/:id` - Delete address
- `GET /api/v1/addresses/guest/:guestId` - Get guest addresses
- `GET /api/v1/addresses/type/:type` - Get addresses by type
- `POST /api/v1/addresses/:id/verify` - Verify address
- `POST /api/v1/addresses/:id/set-default` - Set as default address

### Emergency Contacts

- `POST /api/v1/emergency-contacts` - Create emergency contact
- `GET /api/v1/emergency-contacts` - Get all emergency contacts
- `GET /api/v1/emergency-contacts/:id` - Get emergency contact by ID
- `PUT /api/v1/emergency-contacts/:id` - Update emergency contact
- `DELETE /api/v1/emergency-contacts/:id` - Delete emergency contact
- `GET /api/v1/emergency-contacts/guest/:guestId` - Get guest emergency contacts
- `POST /api/v1/emergency-contacts/:id/verify` - Verify emergency contact
- `POST /api/v1/emergency-contacts/:id/set-primary` - Set as primary contact

### Loyalty Programs

- `POST /api/v1/loyalty` - Create loyalty program
- `GET /api/v1/loyalty` - Get all loyalty programs
- `GET /api/v1/loyalty/:id` - Get loyalty program by ID
- `PUT /api/v1/loyalty/:id` - Update loyalty program
- `DELETE /api/v1/loyalty/:id` - Delete loyalty program
- `GET /api/v1/loyalty/guest/:guestId` - Get guest loyalty program
- `POST /api/v1/loyalty/:id/add-points` - Add points
- `POST /api/v1/loyalty/:id/redeem-points` - Redeem points
- `GET /api/v1/loyalty/:id/benefits` - Get loyalty benefits

### Check-ins

- `POST /api/v1/check-ins` - Create check-in
- `GET /api/v1/check-ins` - Get all check-ins
- `GET /api/v1/check-ins/:id` - Get check-in by ID
- `PUT /api/v1/check-ins/:id` - Update check-in
- `DELETE /api/v1/check-ins/:id` - Delete check-in
- `GET /api/v1/check-ins/guest/:guestId` - Get guest check-ins
- `GET /api/v1/check-ins/hotel/:hotelId` - Get hotel check-ins
- `POST /api/v1/check-ins/:id/complete` - Complete check-in

### Check-outs

- `POST /api/v1/check-outs` - Create check-out
- `GET /api/v1/check-outs` - Get all check-outs
- `GET /api/v1/check-outs/:id` - Get check-out by ID
- `PUT /api/v1/check-outs/:id` - Update check-out
- `DELETE /api/v1/check-outs/:id` - Delete check-out
- `GET /api/v1/check-outs/guest/:guestId` - Get guest check-outs
- `GET /api/v1/check-outs/hotel/:hotelId` - Get hotel check-outs
- `POST /api/v1/check-outs/:id/complete` - Complete check-out

### Reviews

- `POST /api/v1/reviews` - Create review
- `GET /api/v1/reviews` - Get all reviews
- `GET /api/v1/reviews/:id` - Get review by ID
- `PUT /api/v1/reviews/:id` - Update review
- `DELETE /api/v1/reviews/:id` - Delete review
- `GET /api/v1/reviews/guest/:guestId` - Get guest reviews
- `GET /api/v1/reviews/hotel/:hotelId` - Get hotel reviews
- `POST /api/v1/reviews/:id/vote` - Vote on review
- `POST /api/v1/reviews/:id/verify` - Verify review

### Feedback

- `POST /api/v1/feedback` - Create feedback
- `GET /api/v1/feedback` - Get all feedback
- `GET /api/v1/feedback/:id` - Get feedback by ID
- `PUT /api/v1/feedback/:id` - Update feedback
- `DELETE /api/v1/feedback/:id` - Delete feedback
- `GET /api/v1/feedback/guest/:guestId` - Get guest feedback
- `GET /api/v1/feedback/hotel/:hotelId` - Get hotel feedback
- `POST /api/v1/feedback/:id/assign` - Assign feedback
- `POST /api/v1/feedback/:id/resolve` - Resolve feedback

### Activities

- `GET /api/v1/activities` - Get all activities
- `GET /api/v1/activities/:id` - Get activity by ID
- `GET /api/v1/activities/guest/:guestId` - Get guest activities
- `GET /api/v1/activities/type/:type` - Get activities by type
- `POST /api/v1/activities` - Create activity
- `GET /api/v1/activities/export` - Export activities

### Sessions

- `GET /api/v1/sessions` - Get all sessions
- `GET /api/v1/sessions/:id` - Get session by ID
- `GET /api/v1/sessions/guest/:guestId` - Get guest sessions
- `DELETE /api/v1/sessions/:id` - Delete session
- `POST /api/v1/sessions/:id/refresh` - Refresh session
- `POST /api/v1/sessions/guest/:guestId/terminate-all` - Terminate all guest sessions

### Verifications

- `POST /api/v1/verifications` - Create verification
- `GET /api/v1/verifications` - Get all verifications
- `GET /api/v1/verifications/:id` - Get verification by ID
- `PUT /api/v1/verifications/:id` - Update verification
- `DELETE /api/v1/verifications/:id` - Delete verification
- `GET /api/v1/verifications/guest/:guestId` - Get guest verifications
- `GET /api/v1/verifications/type/:type` - Get verifications by type
- `POST /api/v1/verifications/:id/verify` - Verify code
- `POST /api/v1/verifications/:id/resend` - Resend verification

### System

- `GET /health` - Health check
- `GET /metrics` - Prometheus metrics
- `GET /api/docs` - Swagger documentation

## Environment Variables

Copy `env.example` to `.env` and configure:

```bash
# Server Configuration
NODE_ENV=development
PORT=4003

# Database
DATABASE_URL=postgresql://guest_user:guest_password@localhost:5440/guest_db?schema=public

# Redis Configuration
REDIS_URL=redis://localhost:6379

# Kafka Configuration
KAFKA_BROKER=localhost:9092

# Service URLs
AUTH_SERVICE_URL=http://localhost:4001
BOOKING_SERVICE_URL=http://localhost:4002
PAYMENT_SERVICE_URL=http://localhost:4004
NOTIFICATION_SERVICE_URL=http://localhost:4005
HOTEL_MANAGEMENT_SERVICE_URL=http://localhost:4006
CONSUMPTION_SERVICE_URL=http://localhost:4007
COMMUNICATION_SERVICE_URL=http://localhost:4008

# Observability
JAEGER_ENDPOINT=http://localhost:14268/api/traces

# CORS
FRONTEND_URL=http://localhost:3001
BASE_URL=http://localhost:4003

# File Upload Configuration
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/gif,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document
UPLOAD_PATH=/app/uploads
TEMP_PATH=/app/temp

# Image Processing
IMAGE_QUALITY=80
IMAGE_MAX_WIDTH=1920
IMAGE_MAX_HEIGHT=1080
THUMBNAIL_SIZE=300

# Document Processing
DOCUMENT_OCR_ENABLED=true
DOCUMENT_VERIFICATION_ENABLED=true
DOCUMENT_EXPIRY_CHECK_ENABLED=true

# QR Code Configuration
QR_CODE_SIZE=200
QR_CODE_ERROR_CORRECTION_LEVEL=M
QR_CODE_MARGIN=4

# PDF Generation
PDF_TEMPLATE_PATH=/app/templates
PDF_OUTPUT_PATH=/app/generated

# Excel Export
EXCEL_TEMPLATE_PATH=/app/templates
EXCEL_OUTPUT_PATH=/app/exports

# Guest Verification
VERIFICATION_CODE_LENGTH=6
VERIFICATION_CODE_EXPIRY=300
VERIFICATION_MAX_ATTEMPTS=3
VERIFICATION_LOCKOUT_DURATION=900

# Guest Session
SESSION_DURATION=86400
SESSION_REFRESH_THRESHOLD=3600
MAX_CONCURRENT_SESSIONS=5

# Guest Activity Tracking
ACTIVITY_RETENTION_DAYS=90
ACTIVITY_BATCH_SIZE=100
ACTIVITY_FLUSH_INTERVAL=30000

# Guest Data Privacy
DATA_RETENTION_DAYS=2555
DATA_ANONYMIZATION_ENABLED=true
DATA_EXPORT_ENABLED=true
DATA_DELETION_ENABLED=true

# Guest Loyalty Program
LOYALTY_POINTS_MULTIPLIER=1.0
LOYALTY_TIER_THRESHOLDS=100,500,1000,2500,5000
LOYALTY_POINTS_EXPIRY_DAYS=365
LOYALTY_BONUS_EVENTS=birthday,anniversary,first_visit

# Guest Review System
REVIEW_MIN_RATING=1
REVIEW_MAX_RATING=5
REVIEW_REQUIRE_VERIFICATION=true
REVIEW_AUTO_PUBLISH=false
REVIEW_MODERATION_ENABLED=true

# Guest Feedback System
FEEDBACK_AUTO_ASSIGNMENT=true
FEEDBACK_ESCALATION_THRESHOLD=24
FEEDBACK_PRIORITY_MAPPING=low:1,medium:2,high:3,urgent:4
FEEDBACK_RESPONSE_TIME_SLA=24

# Guest Check-in/Check-out
CHECK_IN_BUFFER_MINUTES=30
CHECK_OUT_BUFFER_MINUTES=30
EARLY_CHECK_IN_FEE_PERCENTAGE=0.1
LATE_CHECK_OUT_FEE_PERCENTAGE=0.1

# Guest Communication
COMMUNICATION_PREFERENCES_DEFAULT=email,sms
COMMUNICATION_OPT_OUT_ENABLED=true
COMMUNICATION_MARKETING_CONSENT_REQUIRED=true

# Guest Analytics
ANALYTICS_BATCH_SIZE=100
ANALYTICS_FLUSH_INTERVAL=30000
ANALYTICS_RETENTION_DAYS=365
ANALYTICS_AGGREGATION_INTERVAL=3600

# Guest Security
PASSWORD_MIN_LENGTH=8
PASSWORD_REQUIRE_UPPERCASE=true
PASSWORD_REQUIRE_LOWERCASE=true
PASSWORD_REQUIRE_NUMBERS=true
PASSWORD_REQUIRE_SYMBOLS=true
PASSWORD_HISTORY_COUNT=5
ACCOUNT_LOCKOUT_ATTEMPTS=5
ACCOUNT_LOCKOUT_DURATION=900

# Guest Data Export
EXPORT_FORMATS=json,csv,xlsx,pdf
EXPORT_MAX_RECORDS=10000
EXPORT_RETENTION_DAYS=7
EXPORT_ENCRYPTION_ENABLED=true

# Guest Data Import
IMPORT_MAX_FILE_SIZE=52428800
IMPORT_BATCH_SIZE=1000
IMPORT_VALIDATION_ENABLED=true
IMPORT_ROLLBACK_ENABLED=true

# Guest Data Backup
BACKUP_ENABLED=true
BACKUP_INTERVAL=86400
BACKUP_RETENTION_DAYS=30
BACKUP_ENCRYPTION_ENABLED=true
BACKUP_COMPRESSION_ENABLED=true

# Guest Data Migration
MIGRATION_BATCH_SIZE=1000
MIGRATION_RETRY_ATTEMPTS=3
MIGRATION_ROLLBACK_ENABLED=true
MIGRATION_VALIDATION_ENABLED=true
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
docker-compose up guest-service --build
```

## Database Schema

### Guests Table
- `id` (UUID, Primary Key)
- `firstName` (String)
- `lastName` (String)
- `email` (String, Unique, Optional)
- `phone` (String, Optional)
- `dateOfBirth` (DateTime, Optional)
- `gender` (Enum: MALE, FEMALE, OTHER, PREFER_NOT_TO_SAY)
- `nationality` (String, Optional)
- `language` (String, Default: pt-BR)
- `timezone` (String, Default: America/Sao_Paulo)
- `isActive` (Boolean, Default: true)
- `isVerified` (Boolean, Default: false)
- `verifiedAt` (DateTime, Optional)
- `lastLoginAt` (DateTime, Optional)
- `profileImage` (String, Optional)
- `metadata` (JSON)
- `idempotencyKey` (String, Unique)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Guest Profiles Table
- `id` (UUID, Primary Key)
- `guestId` (UUID, Foreign Key, Unique)
- `bio` (String, Optional)
- `interests` (String Array)
- `dietaryRestrictions` (String Array)
- `accessibilityNeeds` (String Array)
- `specialRequests` (String, Optional)
- `socialMedia` (JSON)
- `preferences` (JSON)
- `metadata` (JSON)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Guest Documents Table
- `id` (UUID, Primary Key)
- `guestId` (UUID, Foreign Key)
- `type` (Enum: PASSPORT, NATIONAL_ID, DRIVER_LICENSE, CPF, CNPJ, OTHER)
- `number` (String)
- `issuingCountry` (String)
- `issuingDate` (DateTime, Optional)
- `expiryDate` (DateTime, Optional)
- `isVerified` (Boolean, Default: false)
- `verifiedAt` (DateTime, Optional)
- `filePath` (String, Optional)
- `metadata` (JSON)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Guest Preferences Table
- `id` (UUID, Primary Key)
- `guestId` (UUID, Foreign Key)
- `category` (Enum: ROOM, DINING, ACTIVITIES, COMMUNICATION, PRIVACY, ACCESSIBILITY, GENERAL)
- `key` (String)
- `value` (String)
- `isActive` (Boolean, Default: true)
- `metadata` (JSON)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Guest Addresses Table
- `id` (UUID, Primary Key)
- `guestId` (UUID, Foreign Key)
- `type` (Enum: HOME, WORK, BILLING, SHIPPING, OTHER)
- `street` (String)
- `city` (String)
- `state` (String)
- `country` (String)
- `postalCode` (String)
- `isDefault` (Boolean, Default: false)
- `isVerified` (Boolean, Default: false)
- `metadata` (JSON)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Emergency Contacts Table
- `id` (UUID, Primary Key)
- `guestId` (UUID, Foreign Key)
- `name` (String)
- `relationship` (String)
- `phone` (String)
- `email` (String, Optional)
- `isPrimary` (Boolean, Default: false)
- `isVerified` (Boolean, Default: false)
- `metadata` (JSON)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Guest Loyalty Programs Table
- `id` (UUID, Primary Key)
- `guestId` (UUID, Foreign Key, Unique)
- `programName` (String)
- `memberId` (String)
- `tier` (Enum: BRONZE, SILVER, GOLD, PLATINUM, DIAMOND)
- `points` (Int, Default: 0)
- `totalSpent` (Float, Default: 0)
- `totalStays` (Int, Default: 0)
- `lastActivity` (DateTime, Optional)
- `isActive` (Boolean, Default: true)
- `metadata` (JSON)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Guest Check-ins Table
- `id` (UUID, Primary Key)
- `guestId` (UUID, Foreign Key)
- `hotelId` (String)
- `bookingId` (String)
- `roomId` (String)
- `checkInTime` (DateTime)
- `checkOutTime` (DateTime, Optional)
- `status` (Enum: PENDING, ACTIVE, COMPLETED, CANCELLED)
- `notes` (String, Optional)
- `metadata` (JSON)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Guest Check-outs Table
- `id` (UUID, Primary Key)
- `guestId` (UUID, Foreign Key)
- `hotelId` (String)
- `bookingId` (String)
- `roomId` (String)
- `checkOutTime` (DateTime)
- `status` (Enum: PENDING, COMPLETED, CANCELLED)
- `notes` (String, Optional)
- `metadata` (JSON)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Guest Reviews Table
- `id` (UUID, Primary Key)
- `guestId` (UUID, Foreign Key)
- `hotelId` (String)
- `bookingId` (String)
- `rating` (Int, 1-5)
- `title` (String, Optional)
- `comment` (String, Optional)
- `isPublic` (Boolean, Default: true)
- `isVerified` (Boolean, Default: false)
- `helpfulVotes` (Int, Default: 0)
- `metadata` (JSON)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Guest Feedback Table
- `id` (UUID, Primary Key)
- `guestId` (UUID, Foreign Key)
- `hotelId` (String, Optional)
- `bookingId` (String, Optional)
- `category` (Enum: SERVICE, FACILITIES, FOOD, CLEANLINESS, STAFF, BOOKING, PAYMENT, OTHER)
- `subject` (String)
- `message` (String)
- `priority` (Enum: LOW, MEDIUM, HIGH, URGENT)
- `status` (Enum: OPEN, IN_PROGRESS, RESOLVED, CLOSED, CANCELLED)
- `assignedTo` (String, Optional)
- `resolvedAt` (DateTime, Optional)
- `response` (String, Optional)
- `metadata` (JSON)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Guest Activities Table
- `id` (UUID, Primary Key)
- `guestId` (UUID, Foreign Key)
- `activity` (String)
- `type` (Enum: LOGIN, LOGOUT, PROFILE_UPDATE, PREFERENCE_UPDATE, DOCUMENT_UPLOAD, REVIEW_SUBMITTED, FEEDBACK_SUBMITTED, BOOKING_CREATED, BOOKING_CANCELLED, CHECK_IN, CHECK_OUT, OTHER)
- `metadata` (JSON)
- `performedAt` (DateTime)

### Guest Sessions Table
- `id` (UUID, Primary Key)
- `guestId` (UUID, Foreign Key)
- `sessionToken` (String, Unique)
- `deviceInfo` (JSON)
- `ipAddress` (String, Optional)
- `userAgent` (String, Optional)
- `isActive` (Boolean, Default: true)
- `expiresAt` (DateTime)
- `lastActivity` (DateTime)
- `createdAt` (DateTime)

### Guest Verifications Table
- `id` (UUID, Primary Key)
- `guestId` (UUID, Foreign Key)
- `type` (Enum: EMAIL, PHONE, DOCUMENT, IDENTITY, OTHER)
- `token` (String, Unique)
- `code` (String, Optional)
- `isVerified` (Boolean, Default: false)
- `verifiedAt` (DateTime, Optional)
- `expiresAt` (DateTime)
- `attempts` (Int, Default: 0)
- `maxAttempts` (Int, Default: 3)
- `metadata` (JSON)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

## Event Streaming

### Published Events

- `guest.created.v1` - New guest created
- `guest.updated.v1` - Guest updated
- `guest.verified.v1` - Guest verified
- `guest.deactivated.v1` - Guest deactivated
- `profile.created.v1` - Profile created
- `profile.updated.v1` - Profile updated
- `document.created.v1` - Document created
- `document.verified.v1` - Document verified
- `preference.updated.v1` - Preference updated
- `address.created.v1` - Address created
- `address.updated.v1` - Address updated
- `emergency_contact.created.v1` - Emergency contact created
- `emergency_contact.updated.v1` - Emergency contact updated
- `loyalty_program.created.v1` - Loyalty program created
- `loyalty_program.updated.v1` - Loyalty program updated
- `check_in.created.v1` - Check-in created
- `check_in.completed.v1` - Check-in completed
- `check_out.created.v1` - Check-out created
- `check_out.completed.v1` - Check-out completed
- `review.created.v1` - Review created
- `review.updated.v1` - Review updated
- `feedback.created.v1` - Feedback created
- `feedback.updated.v1` - Feedback updated
- `activity.created.v1` - Activity created
- `session.created.v1` - Session created
- `session.expired.v1` - Session expired
- `verification.created.v1` - Verification created
- `verification.completed.v1` - Verification completed
- `system.alert.v1` - System alert

### WebSocket Events

- `guest-created`, `guest-updated`, `guest-verified`, `guest-deactivated`
- `profile-created`, `profile-updated`
- `document-created`, `document-verified`
- `preference-updated`
- `address-created`, `address-updated`
- `emergency-contact-created`, `emergency-contact-updated`
- `loyalty-program-created`, `loyalty-program-updated`
- `check-in-created`, `check-in-completed`
- `check-out-created`, `check-out-completed`
- `review-created`, `review-updated`
- `feedback-created`, `feedback-updated`
- `activity-created`
- `session-created`, `session-expired`
- `verification-created`, `verification-completed`
- `system-alert`
- `dashboard-update`, `system-notification`
- `guest-status-update`, `guest-profile-update`, `guest-preference-update`
- `guest-document-update`, `guest-address-update`, `guest-emergency-contact-update`
- `guest-loyalty-update`, `guest-checkin-update`, `guest-checkout-update`
- `guest-review-update`, `guest-feedback-update`, `guest-activity-update`
- `guest-session-update`, `guest-verification-update`
- `analytics-update`, `performance-metrics`
- `error-notification`, `success-notification`, `warning-notification`, `info-notification`

## Guest Management Features

### Profile Management
- Complete guest profile with personal information
- Profile image upload and management
- Bio, interests, and dietary restrictions
- Accessibility needs and special requests
- Social media links and preferences
- Profile completion tracking

### Document Management
- Document upload and storage
- Document verification and validation
- Support for multiple document types
- Document expiry tracking
- OCR and document processing
- Secure document storage

### Preference Management
- Categorized preferences (room, dining, activities, etc.)
- Granular preference settings
- Preference inheritance and defaults
- Preference validation and constraints
- Bulk preference updates
- Preference history tracking

### Address Management
- Multiple address types (home, work, billing, shipping)
- Address verification and validation
- Default address management
- Address geocoding and coordinates
- Address history and changes
- Address privacy controls

### Emergency Contact Management
- Multiple emergency contacts
- Primary contact designation
- Contact verification and validation
- Relationship tracking
- Contact information management
- Emergency contact notifications

### Loyalty Program Management
- Multi-tier loyalty program
- Points accumulation and redemption
- Tier benefits and privileges
- Loyalty program analytics
- Points expiry and management
- Loyalty program customization

### Check-in/Check-out Management
- Check-in and check-out tracking
- Status management and updates
- Check-in/check-out notes
- Early check-in and late check-out fees
- Check-in/check-out analytics
- Integration with booking system

### Review and Feedback System
- Guest review management
- Review verification and moderation
- Review rating and categorization
- Feedback system with categories
- Feedback assignment and resolution
- Review and feedback analytics

### Activity Tracking
- Complete activity audit trail
- Activity categorization and filtering
- Activity metadata and context
- Activity retention and cleanup
- Activity analytics and reporting
- Activity export and backup

### Session Management
- Guest session tracking
- Device information and management
- Session security and validation
- Session expiration and cleanup
- Concurrent session limits
- Session analytics and monitoring

### Verification System
- Multi-factor verification
- Email and phone verification
- Document verification
- Identity verification
- Verification code management
- Verification attempt tracking

## Business Rules

### Guest Rules
- Each guest must have a unique email or phone
- Guest profiles are required for full functionality
- Guest verification is required for certain operations
- Guest data retention follows privacy regulations
- Guest preferences must be validated

### Document Rules
- Documents must be verified before use
- Document expiry dates must be checked
- Document types must be supported
- Document files must be secure
- Document access must be controlled

### Preference Rules
- Preferences must be categorized correctly
- Preference values must be valid
- Preference inheritance must be respected
- Preference changes must be tracked
- Preference privacy must be maintained

### Address Rules
- Addresses must be complete and valid
- Default addresses must be unique per guest
- Address verification must be performed
- Address coordinates must be accurate
- Address privacy must be protected

### Emergency Contact Rules
- Emergency contacts must be verified
- Primary contacts must be unique per guest
- Contact information must be complete
- Contact relationships must be valid
- Contact privacy must be maintained

### Loyalty Program Rules
- Points must be calculated correctly
- Tiers must be updated based on criteria
- Benefits must be applied correctly
- Points expiry must be managed
- Loyalty program must be fair

### Check-in/Check-out Rules
- Check-ins must be associated with bookings
- Check-out times must be respected
- Fees must be calculated correctly
- Status must be updated properly
- Integration must be maintained

### Review Rules
- Reviews must be verified
- Ratings must be within valid range
- Reviews must be moderated
- Review content must be appropriate
- Review privacy must be respected

### Feedback Rules
- Feedback must be categorized
- Priority must be assigned correctly
- Feedback must be assigned to staff
- Resolution must be tracked
- Feedback must be responded to

### Activity Rules
- Activities must be logged
- Activity metadata must be complete
- Activity retention must be managed
- Activity privacy must be protected
- Activity analytics must be accurate

### Session Rules
- Sessions must be secure
- Session expiration must be managed
- Concurrent sessions must be limited
- Session data must be protected
- Session analytics must be accurate

### Verification Rules
- Verification codes must be secure
- Verification attempts must be limited
- Verification expiry must be managed
- Verification privacy must be protected
- Verification success must be tracked

## Observability

### Metrics (Prometheus)
- HTTP request count and duration
- Guest operations counter
- Profile operations counter
- Document operations counter
- Preference operations counter
- Address operations counter
- Emergency contact operations counter
- Loyalty program operations counter
- Check-in operations counter
- Check-out operations counter
- Review operations counter
- Feedback operations counter
- Activity operations counter
- Session operations counter
- Verification operations counter
- Active guests gauge
- Guest registration time histogram
- Guest verification time histogram
- Guest profile completion gauge
- Guest document verification gauge
- Guest loyalty tier distribution gauge
- Guest check-in rate gauge
- Guest check-out rate gauge
- Guest review rating gauge
- Guest feedback resolution time histogram
- Guest session duration histogram
- Guest activity frequency counter
- Guest data quality gauge
- Guest retention rate gauge
- Guest satisfaction score gauge
- System health metrics

### Tracing (Jaeger)
- Distributed tracing across requests
- Database query tracing
- Kafka event tracing
- Guest processing tracing
- Document processing tracing
- Verification processing tracing
- Activity tracking tracing

### Logging
- Structured JSON logs
- Request/response logging
- Guest processing logs
- Document processing logs
- Verification processing logs
- Activity tracking logs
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
docker build -t guest-service .

# Run container
docker run -p 4003:4003 \
  -e DATABASE_URL="postgresql://..." \
  -e REDIS_URL="redis://..." \
  -e KAFKA_BROKER="localhost:9092" \
  guest-service
```

## Sample Data

After running the seed script, these sample data are available:

- **Guests**: 5 guests with complete profiles
- **Profiles**: 3 profiles with interests and preferences
- **Documents**: 3 documents (CPF, Passport) with verification
- **Preferences**: 5 preferences across different categories
- **Addresses**: 3 addresses (home, work) with verification
- **Emergency Contacts**: 3 emergency contacts with relationships
- **Loyalty Programs**: 3 loyalty programs with different tiers
- **Check-ins**: 2 check-ins with different statuses
- **Check-outs**: 1 check-out with completion
- **Reviews**: 2 reviews with ratings and verification
- **Feedback**: 2 feedback entries with categories and priorities
- **Activities**: 3 activities tracking different actions
- **Sessions**: 2 active sessions with device information
- **Verifications**: 3 verifications for email and phone

## API Documentation

Once the service is running, visit:
- **Swagger UI**: http://localhost:4003/api/docs
- **Health Check**: http://localhost:4003/health
- **Metrics**: http://localhost:4003/metrics

## Security Considerations

- **Input Validation**: All inputs validated with class-validator
- **Idempotency**: Prevents duplicate operations
- **Data Privacy**: Sensitive guest data protected
- **Document Security**: Secure document storage and access
- **Session Security**: Secure session management
- **Verification Security**: Secure verification codes
- **Audit Trail**: Complete guest history maintained
- **Access Control**: Role-based access control
- **Data Encryption**: Sensitive data encrypted
- **Privacy Compliance**: LGPD and GDPR compliance

## Contributing

1. Follow the established code style
2. Write tests for new features
3. Update documentation
4. Ensure all tests pass
5. Follow conventional commit messages

## License

Private - Hotel Portal Project
