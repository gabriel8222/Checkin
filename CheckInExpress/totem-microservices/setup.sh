#!/bin/bash

# Totem Microservices Setup Script
# This script sets up the complete microservices environment

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🏗️  Setting up Totem Microservices Environment${NC}"
echo ""

# Function to print status
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check prerequisites
print_status "Checking prerequisites..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    print_error "Docker is not installed. Please install Docker and try again."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    print_error "Docker Compose is not installed. Please install Docker Compose and try again."
    exit 1
fi

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    print_error "Docker is not running. Please start Docker and try again."
    exit 1
fi

print_status "Prerequisites check passed"

# Create .env file
print_status "Creating environment configuration..."

if [ ! -f .env ]; then
    cp env.example .env
    print_status ".env file created from template"
    print_warning "Please edit .env file with your configuration"
else
    print_status ".env file already exists"
fi

# Create necessary directories
print_status "Creating necessary directories..."

mkdir -p logs
mkdir -p nginx/ssl
mkdir -p data/postgres-sessions
mkdir -p data/postgres-validations
mkdir -p data/postgres-facial
mkdir -p data/redis
mkdir -p data/rabbitmq

print_status "Directories created"

# Set up database schemas
print_status "Setting up database schemas..."

# Create Prisma schemas for each service
cat > session-service/prisma/schema.prisma << 'EOF'
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Session {
  id               String    @id @default(cuid())
  totemId          String    @map("totem_id")
  operationType    String    @map("operation_type")
  status           String
  reservationCode  String?   @map("reservation_code")
  startedAt        DateTime  @map("started_at")
  expiresAt        DateTime  @map("expires_at")
  completedAt      DateTime? @map("completed_at")
  guestData        Json?     @map("guest_data")
  hotelData        Json?     @map("hotel_data")
  qrValidated      Boolean   @default(false) @map("qr_validated")
  facialValidated  Boolean   @default(false) @map("facial_validated")
  createdAt        DateTime  @default(now()) @map("created_at")
  updatedAt        DateTime  @updatedAt @map("updated_at")

  @@map("sessions")
  @@index([totemId])
  @@index([status])
  @@index([expiresAt])
}
EOF

cat > validation-service/prisma/schema.prisma << 'EOF'
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Validation {
  id          String    @id @default(cuid())
  sessionId   String    @map("session_id")
  type        String
  method      String
  status      String
  data        Json?
  result      Json?
  startedAt   DateTime  @map("started_at")
  completedAt DateTime? @map("completed_at")
  createdAt   DateTime  @default(now()) @map("created_at")

  @@map("validations")
  @@index([sessionId])
  @@index([type])
  @@index([status])
}
EOF

cat > facial-service/prisma/schema.prisma << 'EOF'
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model FacialValidation {
  id              String    @id @default(cuid())
  sessionId       String    @map("session_id")
  faceId          String?   @map("face_id")
  confidenceScore Decimal?  @map("confidence_score") @db.Decimal(3, 2)
  validated       Boolean
  validatedAt     DateTime? @map("validated_at")
  imageData       String?   @map("image_data")
  templateData    String?   @map("template_data")
  metadata        Json?
  createdAt       DateTime  @default(now()) @map("created_at")

  @@map("facial_validations")
  @@index([sessionId])
  @@index([faceId])
  @@index([validated])
}
EOF

print_status "Database schemas created"

# Create Dockerfiles for each service
print_status "Creating Dockerfiles..."

# Session Service Dockerfile
cat > session-service/Dockerfile << 'EOF'
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma/
RUN npm ci --only=production && npm cache clean --force

COPY . .
RUN npx prisma generate
RUN npm run build

FROM node:18-alpine AS production
WORKDIR /app
RUN apk add --no-cache dumb-init
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nestjs -u 1001

COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nestjs:nodejs /app/package*.json ./
COPY --from=builder --chown=nestjs:nodejs /app/prisma ./prisma

USER nestjs
EXPOSE 3001
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3001/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/main"]
EOF

# Validation Service Dockerfile
cat > validation-service/Dockerfile << 'EOF'
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma/
RUN npm ci --only=production && npm cache clean --force

COPY . .
RUN npx prisma generate
RUN npm run build

FROM node:18-alpine AS production
WORKDIR /app
RUN apk add --no-cache dumb-init
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nestjs -u 1001

COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nestjs:nodejs /app/package*.json ./
COPY --from=builder --chown=nestjs:nodejs /app/prisma ./prisma

USER nestjs
EXPOSE 3002
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3002/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/main"]
EOF

# Facial Service Dockerfile
cat > facial-service/Dockerfile << 'EOF'
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma/
RUN npm ci --only=production && npm cache clean --force

COPY . .
RUN npx prisma generate
RUN npm run build

FROM node:18-alpine AS production
WORKDIR /app
RUN apk add --no-cache dumb-init
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nestjs -u 1001

COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nestjs:nodejs /app/package*.json ./
COPY --from=builder --chown=nestjs:nodejs /app/prisma ./prisma

USER nestjs
EXPOSE 3003
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3003/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/main"]
EOF

# Notification Service Dockerfile
cat > notification-service/Dockerfile << 'EOF'
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

COPY . .
RUN npm run build

FROM node:18-alpine AS production
WORKDIR /app
RUN apk add --no-cache dumb-init
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nestjs -u 1001

COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nestjs:nodejs /app/package*.json ./

USER nestjs
EXPOSE 3004
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3004/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/main"]
EOF

print_status "Dockerfiles created"

# Create tsconfig files for each service
print_status "Creating TypeScript configurations..."

for service in session-service validation-service facial-service notification-service; do
    cat > ${service}/tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "module": "commonjs",
    "declaration": true,
    "removeComments": true,
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "allowSyntheticDefaultImports": true,
    "target": "ES2020",
    "sourceMap": true,
    "outDir": "./dist",
    "baseUrl": "./",
    "incremental": true,
    "skipLibCheck": true,
    "strictNullChecks": false,
    "noImplicitAny": false,
    "strictBindCallApply": false,
    "forceConsistentCasingInFileNames": false,
    "noFallthroughCasesInSwitch": false,
    "paths": {
      "@/*": ["src/*"],
      "@domain/*": ["src/domain/*"],
      "@application/*": ["src/application/*"],
      "@infrastructure/*": ["src/infrastructure/*"],
      "@presentation/*": ["src/presentation/*"]
    }
  }
}
EOF
done

print_status "TypeScript configurations created"

# Create nest-cli.json for each service
print_status "Creating NestJS configurations..."

for service in session-service validation-service facial-service notification-service; do
    cat > ${service}/nest-cli.json << 'EOF'
{
  "$schema": "https://json.schemastore.org/nest-cli",
  "collection": "@nestjs/schematics",
  "sourceRoot": "src",
  "compilerOptions": {
    "deleteOutDir": true
  }
}
EOF
done

print_status "NestJS configurations created"

# Create .gitignore files
print_status "Creating .gitignore files..."

for service in session-service validation-service facial-service notification-service; do
    cat > ${service}/.gitignore << 'EOF'
# compiled output
/dist
/node_modules

# Logs
logs
*.log
npm-debug.log*
pnpm-debug.log*
yarn-debug.log*
yarn-error.log*
lerna-debug.log*

# OS
.DS_Store

# Tests
/coverage
/.nyc_output

# IDEs and editors
/.idea
.project
.classpath
.c9/
*.launch
.settings/
*.sublime-workspace

# IDE - VSCode
.vscode/*
!.vscode/settings.json
!.vscode/tasks.json
!.vscode/launch.json
!.vscode/extensions.json

# dotenv environment variable files
.env
.env.development.local
.env.test.local
.env.production.local
.env.local

# temp
/tmp
/temp
EOF
done

print_status ".gitignore files created"

# Create package.json files for each service (if they don't exist)
print_status "Ensuring package.json files exist..."

for service in session-service validation-service facial-service notification-service; do
    if [ ! -f "${service}/package.json" ]; then
        print_warning "package.json not found for ${service}, creating basic one..."
        cat > ${service}/package.json << 'EOF'
{
  "name": "service",
  "version": "1.0.0",
  "description": "Microservice",
  "main": "dist/main.js",
  "scripts": {
    "build": "nest build",
    "start": "nest start",
    "start:dev": "nest start --watch",
    "start:prod": "node dist/main"
  },
  "dependencies": {
    "@nestjs/common": "^10.0.0",
    "@nestjs/core": "^10.0.0",
    "@nestjs/platform-express": "^10.0.0"
  },
  "devDependencies": {
    "@nestjs/cli": "^10.0.0",
    "typescript": "^5.1.3"
  }
}
EOF
    fi
done

print_status "Package.json files verified"

# Create basic source structure for each service
print_status "Creating basic source structure..."

for service in session-service validation-service facial-service notification-service; do
    mkdir -p ${service}/src
    mkdir -p ${service}/src/domain
    mkdir -p ${service}/src/infrastructure
    mkdir -p ${service}/src/presentation
    mkdir -p ${service}/src/shared
done

print_status "Source structure created"

# Create a basic main.ts for each service
print_status "Creating basic main.ts files..."

for service in session-service validation-service facial-service notification-service; do
    if [ ! -f "${service}/src/main.ts" ]; then
        cat > ${service}/src/main.ts << 'EOF'
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(3000);
}
bootstrap();
EOF
    fi
done

print_status "Basic main.ts files created"

# Create a basic app.module.ts for each service
print_status "Creating basic app.module.ts files..."

for service in session-service validation-service facial-service notification-service; do
    if [ ! -f "${service}/src/app.module.ts" ]; then
        cat > ${service}/src/app.module.ts << 'EOF'
import { Module } from '@nestjs/common';

@Module({
  imports: [],
  controllers: [],
  providers: [],
})
export class AppModule {}
EOF
    fi
done

print_status "Basic app.module.ts files created"

print_status "Setup completed successfully!"
echo ""
echo -e "${GREEN}🎉 Totem Microservices environment is ready!${NC}"
echo ""
echo -e "${BLUE}📋 Next Steps:${NC}"
echo -e "  1. Edit .env file with your configuration"
echo -e "  2. Run: ./deploy.sh development"
echo -e "  3. Access APIs at: http://localhost:8000"
echo ""
echo -e "${BLUE}🔧 Configuration:${NC}"
echo -e "  • API Gateway: http://localhost:8000"
echo -e "  • Session Service: http://localhost:3001"
echo -e "  • Validation Service: http://localhost:3002"
echo -e "  • Facial Service: http://localhost:3003"
echo -e "  • Notification Service: http://localhost:3004"
echo ""
echo -e "${GREEN}🚀 Ready to deploy!${NC}"
