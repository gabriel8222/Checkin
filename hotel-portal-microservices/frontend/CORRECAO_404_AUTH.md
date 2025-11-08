# 🛠️ Correção 404 - Endpoints de Autenticação

## ❌ Problema Identificado

**Erro**: `Failed to load resource: the server responded with a status of 404 (Not Found)`  
**Endpoint**: `api/v1/auth/login`

### Causa Raiz

O `authService.ts` estava usando endpoints incorretos:
- ❌ **Errado**: `/hotel-portal/auth/login` 
- ✅ **Correto**: `/auth/login`

## 🏗️ Arquitetura de Microserviços

### Estrutura de Rotas do Gateway

```
API Gateway (localhost:3001)
├── /api/v1/auth/*          → Auth Service (porta 4001)
├── /api/v1/hotel-portal/*  → Hotel Management Service (porta 4006)
├── /api/v1/bookings/*      → Booking Service (porta 4002)
├── /api/v1/guests/*        → Guest Service (porta 4003)
└── /api/v1/payments/*      → Payment Service (porta 4004)
```

### Serviços e Portas

| Serviço | Porta | Descrição |
|---------|-------|-----------|
| **Frontend** | 3000 | Next.js - Interface do usuário |
| **Gateway** | 3001 | API Gateway - Ponto de entrada único |
| **Auth Service** | 4001 | Autenticação e autorização |
| **Booking Service** | 4002 | Gestão de reservas |
| **Guest Service** | 4003 | Gestão de hóspedes |
| **Payment Service** | 4004 | Processamento de pagamentos |
| **Hotel Management** | 4006 | Gestão de hotéis e usuários do portal |

## ✅ Correções Realizadas

### Arquivo: `src/services/authService.ts`

#### 1. Endpoint de Login
```typescript
// ANTES ❌
const response = await api.post<AuthResponse>('/hotel-portal/auth/login', credentials);

// DEPOIS ✅
const response = await api.post<AuthResponse>('/auth/login', credentials);
```

#### 2. Endpoint de Logout
```typescript
// ANTES ❌
await api.post('/hotel-portal/auth/logout');

// DEPOIS ✅
await api.post('/auth/logout');
```

#### 3. Endpoint de Obter Usuário Atual
```typescript
// ANTES ❌
const response = await api.get<User>('/hotel-portal/auth/me');

// DEPOIS ✅
const response = await api.get<User>('/auth/me');
```

## 📋 Endpoints de Autenticação Disponíveis

### Auth Service (via Gateway)

| Método | Endpoint | Descrição | Auth Necessária |
|--------|----------|-----------|-----------------|
| POST | `/api/v1/auth/register` | Registrar novo usuário | ❌ |
| POST | `/api/v1/auth/login` | Fazer login | ❌ |
| POST | `/api/v1/auth/logout` | Fazer logout | ✅ |
| POST | `/api/v1/auth/refresh` | Renovar token | ✅ |
| POST | `/api/v1/auth/validate` | Validar token | ✅ |
| GET | `/api/v1/auth/me` | Obter usuário atual | ✅ |

### Formato de Request/Response

#### Login Request
```json
{
  "email": "admin@hotel.com",
  "password": "admin123"
}
```

#### Login Response (Sucesso)
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 900,
  "user": {
    "id": "uuid-123",
    "name": "Admin User",
    "email": "admin@hotel.com",
    "roles": ["admin"]
  }
}
```

## 🚀 Como Testar

### 1. Iniciar os Serviços

#### Terminal 1 - Auth Service
```powershell
cd hotel-portal-microservices\auth-service
npm run start:dev
```

#### Terminal 2 - Gateway
```powershell
cd hotel-portal-microservices\gateway
npm run start:dev
```

#### Terminal 3 - Frontend
```powershell
cd hotel-portal-microservices\frontend
npm run dev
```

### 2. Verificar Logs

Após iniciar os serviços, você deve ver:

```
🚀 Auth Service running on port 4001
📚 API Documentation available at http://localhost:4001/api/docs

🚀 API Gateway running on port 3001
📚 API Documentation available at http://localhost:3001/api/docs

▲ Next.js 15.x ready on http://localhost:3000
```

### 3. Testar Login

#### Opção A: Via Interface (Frontend)
1. Acesse: http://localhost:3000/login
2. Use as credenciais:
   - **Email**: `admin@hotel.com`
   - **Senha**: `admin123`
3. Clique em "Entrar"

#### Opção B: Via Swagger (Gateway)
1. Acesse: http://localhost:3001/api/docs
2. Expanda `POST /api/v1/auth/login`
3. Clique em "Try it out"
4. Cole o JSON:
```json
{
  "email": "admin@hotel.com",
  "password": "admin123"
}
```
5. Clique em "Execute"

#### Opção C: Via cURL
```bash
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@hotel.com","password":"admin123"}'
```

### 4. Verificar no Console do Browser

Você deve ver logs como:
```
✅ Token adicionado ao header
🚀 Requisição sendo feita para: /auth/login
🔧 Método: POST
🌐 Base URL: http://localhost:3001/api/v1
✅ Resposta recebida com sucesso: 200
💾 Salvando token no localStorage: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
✅ Token salvo com sucesso!
```

## 🐛 Troubleshooting

### Erro: Cannot connect to auth service

**Sintoma**: `ECONNREFUSED 127.0.0.1:4001`

**Solução**:
1. Verifique se o auth-service está rodando:
```powershell
netstat -ano | findstr :4001
```

2. Se não estiver, inicie:
```powershell
cd hotel-portal-microservices\auth-service
npm run start:dev
```

### Erro: Gateway não encontra o serviço

**Sintoma**: `502 Bad Gateway`

**Solução**:
1. Verifique variáveis de ambiente do gateway
2. Arquivo: `gateway/.env`
```env
AUTH_SERVICE_URL=http://localhost:4001
```

### Erro: Invalid credentials

**Sintoma**: `401 Unauthorized`

**Solução**:
1. Verifique se o banco de dados do auth-service está populado
2. Execute o seed:
```powershell
cd hotel-portal-microservices\auth-service
npm run prisma:seed
```

### Erro: CORS

**Sintoma**: `Access-Control-Allow-Origin missing`

**Solução**:
1. Verifique se o gateway está configurado para aceitar requests do frontend
2. Arquivo: `gateway/src/main.ts`
```typescript
app.enableCors({
  origin: ['http://localhost:3000'],
  credentials: true,
});
```

## 📝 Checklist de Verificação

Antes de reportar problemas, verifique:

- [ ] Auth Service rodando na porta 4001
- [ ] Gateway rodando na porta 3001  
- [ ] Frontend rodando na porta 3000
- [ ] Banco de dados PostgreSQL ativo
- [ ] Redis ativo (se usado)
- [ ] Variáveis de ambiente configuradas
- [ ] Migrations executadas
- [ ] Seed executado (dados de teste)

## 📊 Status dos Serviços

Para verificar o status de todos os serviços:

```powershell
# Verificar portas em uso
netstat -ano | findstr ":3000 :3001 :4001 :4002 :4003 :4004 :4006"
```

Você deve ver todas as portas listadas e ativas.

## ✅ Resultado Esperado

Após as correções, o login deve funcionar corretamente:

1. ✅ Request para `/api/v1/auth/login` retorna **200 OK**
2. ✅ Token JWT é retornado na resposta
3. ✅ Token é salvo no localStorage
4. ✅ Usuário é redirecionado para o dashboard
5. ✅ Dashboard carrega os dados corretamente

---

**Data da Correção**: 23/10/2025  
**Status**: ✅ CONCLUÍDO  
**Impacto**: 🟢 BAIXO - Apenas correção de rotas  
**Breaking Changes**: ❌ NÃO


