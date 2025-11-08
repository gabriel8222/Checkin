# Financial Service

Financial Management Microservice for Hotel Portal.

## 🎯 Overview

This service handles all financial operations including transactions, bank reconciliation, NF-e generation, and financial reporting.

## ✨ Features

- 💰 **Financial Transactions**: Create, update, delete, and query transactions
- 🏦 **Bank Reconciliation**: Match transactions with bank statements
- 📄 **NF-e Management**: Generate and manage electronic invoices
- 📊 **Dashboard & Reports**: KPIs, summaries, and financial analytics
- 🔐 **JWT Authentication**: Secure endpoints with JWT tokens
- 📚 **Swagger Documentation**: Auto-generated API documentation

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment

```bash
cp env.example .env
# Edit .env with your configuration
```

### 3. Setup Database

```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# (Optional) Run seeds
npm run prisma:seed
```

### 4. Start Service

```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod
```

## 📊 Database

### PostgreSQL Configuration

```env
DATABASE_URL=postgresql://financial_user:financial_password@localhost:5436/financial_db?schema=public
```

### Create Database Manually

```sql
CREATE DATABASE financial_db;
CREATE USER financial_user WITH ENCRYPTED PASSWORD 'financial_password';
GRANT ALL PRIVILEGES ON DATABASE financial_db TO financial_user;
```

## 🔗 API Endpoints

### Transactions

- `POST /api/v1/financial/transactions` - Create transaction
- `GET /api/v1/financial/transactions` - List transactions
- `GET /api/v1/financial/transactions/:id` - Get transaction by ID
- `PUT /api/v1/financial/transactions/:id` - Update transaction
- `DELETE /api/v1/financial/transactions/:id` - Delete transaction

### Dashboard

- `GET /api/v1/financial/dashboard/kpis?hotelId={hotelId}` - Get KPIs

### Reports

- `GET /api/v1/financial/reports/summary?hotelId={hotelId}&startDate={date}&endDate={date}` - Financial summary

### System

- `GET /api/v1/health` - Health check
- `GET /api/docs` - Swagger documentation

## 📝 Environment Variables

```env
# Server
NODE_ENV=development
PORT=4009

# Database
DATABASE_URL=postgresql://financial_user:financial_password@localhost:5436/financial_db?schema=public

# Redis
REDIS_URL=redis://localhost:6379

# Kafka
KAFKA_BROKER=localhost:9092

# JWT (must match auth-service)
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=15m

# CORS
FRONTEND_URL=http://localhost:3001
```

## 🔧 Development

### Run Prisma Studio

```bash
npm run prisma:studio
```

### Run Tests

```bash
npm test
npm run test:watch
npm run test:cov
```

### Lint & Format

```bash
npm run lint
npm run format
```

## 🏗️ Project Structure

```
financial-service/
├── src/
│   ├── modules/
│   │   └── financial/
│   │       ├── dto/
│   │       ├── financial.controller.ts
│   │       ├── financial.service.ts
│   │       └── financial.module.ts
│   ├── database/
│   │   ├── prisma.service.ts
│   │   └── database.module.ts
│   ├── app.module.ts
│   └── main.ts
├── prisma/
│   └── schema.prisma
├── package.json
├── tsconfig.json
└── README.md
```

## 🔐 Authentication

This service uses JWT authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer {your-jwt-token}
```

## 📚 Documentation

Access Swagger documentation at: `http://localhost:4009/api/docs`

## 🐛 Troubleshooting

### Port already in use

```bash
# Find process using port 4009
netstat -ano | findstr :4009

# Kill process (Windows)
taskkill /PID {process-id} /F
```

### Database connection error

1. Check if PostgreSQL is running
2. Verify DATABASE_URL in .env
3. Ensure database exists and user has permissions

## 🚀 Deployment

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
CMD ["npm", "run", "start:prod"]
```

### Health Check

```bash
curl http://localhost:4009/api/v1/health
```

## 📄 License

MIT












Financial Management Microservice for Hotel Portal.

## 🎯 Overview

This service handles all financial operations including transactions, bank reconciliation, NF-e generation, and financial reporting.

## ✨ Features

- 💰 **Financial Transactions**: Create, update, delete, and query transactions
- 🏦 **Bank Reconciliation**: Match transactions with bank statements
- 📄 **NF-e Management**: Generate and manage electronic invoices
- 📊 **Dashboard & Reports**: KPIs, summaries, and financial analytics
- 🔐 **JWT Authentication**: Secure endpoints with JWT tokens
- 📚 **Swagger Documentation**: Auto-generated API documentation

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment

```bash
cp env.example .env
# Edit .env with your configuration
```

### 3. Setup Database

```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# (Optional) Run seeds
npm run prisma:seed
```

### 4. Start Service

```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod
```

## 📊 Database

### PostgreSQL Configuration

```env
DATABASE_URL=postgresql://financial_user:financial_password@localhost:5436/financial_db?schema=public
```

### Create Database Manually

```sql
CREATE DATABASE financial_db;
CREATE USER financial_user WITH ENCRYPTED PASSWORD 'financial_password';
GRANT ALL PRIVILEGES ON DATABASE financial_db TO financial_user;
```

## 🔗 API Endpoints

### Transactions

- `POST /api/v1/financial/transactions` - Create transaction
- `GET /api/v1/financial/transactions` - List transactions
- `GET /api/v1/financial/transactions/:id` - Get transaction by ID
- `PUT /api/v1/financial/transactions/:id` - Update transaction
- `DELETE /api/v1/financial/transactions/:id` - Delete transaction

### Dashboard

- `GET /api/v1/financial/dashboard/kpis?hotelId={hotelId}` - Get KPIs

### Reports

- `GET /api/v1/financial/reports/summary?hotelId={hotelId}&startDate={date}&endDate={date}` - Financial summary

### System

- `GET /api/v1/health` - Health check
- `GET /api/docs` - Swagger documentation

## 📝 Environment Variables

```env
# Server
NODE_ENV=development
PORT=4009

# Database
DATABASE_URL=postgresql://financial_user:financial_password@localhost:5436/financial_db?schema=public

# Redis
REDIS_URL=redis://localhost:6379

# Kafka
KAFKA_BROKER=localhost:9092

# JWT (must match auth-service)
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=15m

# CORS
FRONTEND_URL=http://localhost:3001
```

## 🔧 Development

### Run Prisma Studio

```bash
npm run prisma:studio
```

### Run Tests

```bash
npm test
npm run test:watch
npm run test:cov
```

### Lint & Format

```bash
npm run lint
npm run format
```

## 🏗️ Project Structure

```
financial-service/
├── src/
│   ├── modules/
│   │   └── financial/
│   │       ├── dto/
│   │       ├── financial.controller.ts
│   │       ├── financial.service.ts
│   │       └── financial.module.ts
│   ├── database/
│   │   ├── prisma.service.ts
│   │   └── database.module.ts
│   ├── app.module.ts
│   └── main.ts
├── prisma/
│   └── schema.prisma
├── package.json
├── tsconfig.json
└── README.md
```

## 🔐 Authentication

This service uses JWT authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer {your-jwt-token}
```

## 📚 Documentation

Access Swagger documentation at: `http://localhost:4009/api/docs`

## 🐛 Troubleshooting

### Port already in use

```bash
# Find process using port 4009
netstat -ano | findstr :4009

# Kill process (Windows)
taskkill /PID {process-id} /F
```

### Database connection error

1. Check if PostgreSQL is running
2. Verify DATABASE_URL in .env
3. Ensure database exists and user has permissions

## 🚀 Deployment

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
CMD ["npm", "run", "start:prod"]
```

### Health Check

```bash
curl http://localhost:4009/api/v1/health
```

## 📄 License

MIT

















