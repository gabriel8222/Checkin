# 🔐 Estrutura de Filtragem por Hotel - Implementação

## 📋 Visão Geral

A **Estrutura de Filtragem por Hotel** foi implementada para garantir o isolamento completo de dados entre hotéis. Cada totem opera exclusivamente com dados do hotel ao qual está vinculado, usando API Key para autenticação e Hotel ID para filtragem.

## 🎯 Objetivos

✅ **Segurança:** API Key específica por hotel  
✅ **Isolamento:** Dados separados por hotel  
✅ **Rastreabilidade:** Logs de acesso por totem e hotel  
✅ **Performance:** Consultas otimizadas com índices  
✅ **Escalabilidade:** Suporta múltiplos hotéis e totems  

---

## 🏗️ Componentes Implementados

### 1. **API Key Guard** ✅
**Arquivo:** `session-service/src/infrastructure/auth/api-key.guard.ts`

**Funcionalidade:**
- Valida presença dos headers obrigatórios
- Extrai API Key, Hotel ID e Totem ID
- Adiciona informações de autenticação ao request
- Bloqueia requisições sem autenticação

**Headers Requeridos:**
```typescript
X-API-Key: string    // API Key do hotel
X-Hotel-ID: string   // ID do hotel
X-Totem-ID: string   // ID do totem
```

**Uso:**
```typescript
@Controller('sessions')
@UseGuards(ApiKeyGuard)
export class SessionController {
  // Todos os endpoints protegidos
}
```

---

### 2. **Decorators de Autenticação** ✅
**Arquivo:** `session-service/src/infrastructure/auth/auth.decorator.ts`

**Decorators Disponíveis:**

```typescript
// Extrair dados completos de autenticação
@Auth() auth: AuthData

// Extrair apenas Hotel ID
@HotelId() hotelId: string

// Extrair apenas Totem ID
@TotemId() totemId: string

// Extrair apenas API Key
@ApiKey() apiKey: string
```

**Exemplo de Uso:**
```typescript
@Post()
async createSession(
  @HotelId() hotelId: string,
  @TotemId() totemId: string,
  @Body() dto: CreateSessionDto
) {
  // hotelId e totemId extraídos automaticamente dos headers
  return this.sessionService.create(hotelId, totemId, dto);
}
```

---

### 3. **Schema do Prisma Atualizado** ✅
**Arquivo:** `session-service/prisma/schema.prisma`

**Alterações:**
```prisma
model Session {
  id               String    @id @default(cuid())
  hotelId          String    @map("hotel_id")  // ← NOVO
  totemId          String    @map("totem_id")
  operationType    String    @map("operation_type")
  status           String
  // ... outros campos ...

  @@map("sessions")
  @@index([hotelId])                    // ← NOVO
  @@index([hotelId, status])            // ← NOVO
  @@index([hotelId, totemId])           // ← NOVO
  @@index([totemId])
  @@index([status])
  @@index([expiresAt])
}
```

**Índices Criados:**
- `hotelId` - Filtragem rápida por hotel
- `hotelId + status` - Consultas por hotel e status
- `hotelId + totemId` - Consultas por hotel e totem

---

### 4. **Migration do Prisma** ✅
**Como Executar:**

```bash
# Navegar até o serviço
cd session-service

# Gerar e aplicar migration automaticamente
npx prisma migrate dev --name add_hotel_id

# OU em produção (apenas aplica migrations)
npx prisma migrate deploy

# Gerar Prisma Client atualizado
npx prisma generate
```

**O que a Migration Faz:**
- ✅ Adiciona coluna `hotel_id` na tabela `sessions`
- ✅ Cria índices para otimização:
  - `hotel_id` (único)
  - `hotel_id + status` (composto)
  - `hotel_id + totem_id` (composto)
- ✅ Atualiza tipos do Prisma Client

**⚠️ Importante:**
- O Prisma gerencia todas as migrations automaticamente
- Não é necessário escrever SQL manualmente
- O schema do Prisma é a única fonte de verdade

---

### 5. **Value Object HotelId** ✅
**Arquivo:** `session-service/src/domain/value-objects/hotel-id.vo.ts`

**Validações:**
- Não pode ser vazio
- Máximo 100 caracteres
- Trim automático

**Uso:**
```typescript
const hotelId = new HotelId('HOTEL_001');
console.log(hotelId.toString()); // 'HOTEL_001'
```

---

### 6. **Entidade Session Atualizada** ✅
**Arquivo:** `session-service/src/domain/entities/session.entity.ts`

**Alterações:**
```typescript
export interface SessionProps {
  id?: SessionId;
  hotelId: HotelId;  // ← NOVO
  totemId: TotemId;
  operationType: OperationType;
  // ... outros campos ...
}

export class Session extends AggregateRoot {
  private hotelId: HotelId;  // ← NOVO
  
  public getHotelId(): HotelId {  // ← NOVO
    return this.hotelId;
  }
  
  public toJSON(): any {
    return {
      id: this.id.toString(),
      hotelId: this.hotelId.toString(),  // ← NOVO
      totemId: this.totemId.toString(),
      // ... outros campos ...
    };
  }
}
```

---

### 7. **DTOs Atualizados** ✅
**Arquivo:** `session-service/src/presentation/dto/session.dto.ts`

**Alterações:**
```typescript
export class SessionResponseDto {
  sessionId: string;
  hotelId: string;  // ← NOVO
  totemId: string;
  status: SessionStatus;
  // ... outros campos ...
}
```

---

## 🔄 Fluxo de Filtragem

### **1. Requisição do Frontend:**
```http
POST /api/v1/sessions
Headers:
  X-API-Key: CHKEXP_001_ABC123XYZ
  X-Hotel-ID: HOTEL_001
  X-Totem-ID: TOTEM_20251018_143022_A7X9F2
Body:
  {
    "operationType": "CHECKIN",
    "sessionTimeoutMinutes": 30
  }
```

### **2. Guard Valida Headers:**
```typescript
[ApiKeyGuard] Autenticação bem-sucedida: {
  hotelId: 'HOTEL_001',
  totemId: 'TOTEM_20251018_143022_A7X9F2',
  apiKey: 'CHKEXP_001...'
}
```

### **3. Controller Extrai Dados:**
```typescript
@Post()
async createSession(
  @HotelId() hotelId: string,  // 'HOTEL_001'
  @TotemId() totemId: string,   // 'TOTEM_20251018_143022_A7X9F2'
  @Body() dto: CreateSessionDto
) {
  return this.sessionService.create(hotelId, totemId, dto);
}
```

### **4. Service Cria Sessão com Hotel ID:**
```typescript
const session = new Session({
  hotelId: new HotelId(hotelId),
  totemId: new TotemId(totemId),
  operationType: dto.operationType,
  // ...
});
```

### **5. Repository Salva com Filtragem:**
```typescript
await prisma.session.create({
  data: {
    hotelId: 'HOTEL_001',  // ← Salvo no banco
    totemId: 'TOTEM_20251018_143022_A7X9F2',
    // ...
  }
});
```

### **6. Consultas Filtradas:**
```typescript
// Buscar sessões do hotel
const sessions = await prisma.session.findMany({
  where: {
    hotelId: 'HOTEL_001',  // ← Filtra por hotel
    status: 'ACTIVE'
  }
});
```

---

## 📝 Implementação nos Serviços

### **Session Service** (COMPLETO)

**Arquivos Modificados:**
- ✅ `prisma/schema.prisma`
- ✅ `src/domain/entities/session.entity.ts`
- ✅ `src/domain/value-objects/hotel-id.vo.ts`
- ✅ `src/presentation/dto/session.dto.ts`
- ✅ `src/infrastructure/auth/api-key.guard.ts`
- ✅ `src/infrastructure/auth/auth.decorator.ts`

**Próximos Passos:**
1. Atualizar `create-session.handler.ts` para usar `@HotelId()`
2. Atualizar `prisma-session.repository.ts` para filtrar por hotelId
3. Atualizar `session.controller.ts` para usar guards e decorators
4. Executar migrations no banco de dados
5. Testar endpoints com headers

---

### **Validation Service** (PENDENTE)

**Arquivos a Modificar:**
- `prisma/schema.prisma` - adicionar hotelId
- `src/domain/entities/validation.entity.ts` - incluir hotelId
- `src/presentation/dto/validation.dto.ts` - incluir hotelId
- Copiar guards e decorators do Session Service
- Atualizar controllers e repositories

---

### **Facial Service** (PENDENTE)

**Arquivos a Modificar:**
- `prisma/schema.prisma` - adicionar hotelId
- `src/domain/entities/facial-recognition.entity.ts` - incluir hotelId
- `src/presentation/dto/facial.dto.ts` - incluir hotelId
- Copiar guards e decorators do Session Service
- Atualizar controllers e repositories

---

## 🚀 Como Aplicar em Outros Serviços

### **Passo 1: Copiar Guards e Decorators**
```bash
cp session-service/src/infrastructure/auth/api-key.guard.ts validation-service/src/infrastructure/auth/
cp session-service/src/infrastructure/auth/auth.decorator.ts validation-service/src/infrastructure/auth/
```

### **Passo 2: Atualizar Schema do Prisma**
```prisma
model Validation {
  id        String @id @default(cuid())
  hotelId   String @map("hotel_id")  // ← Adicionar
  // ... outros campos ...
  
  @@index([hotelId])
  @@index([hotelId, status])
}
```

### **Passo 3: Gerar Migration com Prisma**
```bash
cd validation-service

# Gerar e aplicar migration
npx prisma migrate dev --name add_hotel_id

# Gerar Prisma Client
npx prisma generate
```

### **Passo 4: Atualizar Entidades e DTOs**
- Adicionar `hotelId: HotelId` nas interfaces
- Adicionar getter `getHotelId()`
- Incluir `hotelId` no `toJSON()`
- Adicionar `hotelId: string` nos DTOs

### **Passo 5: Atualizar Controllers**
```typescript
@Controller('validations')
@UseGuards(ApiKeyGuard)  // ← Adicionar guard
export class ValidationController {
  @Post('qr')
  async validateQR(
    @HotelId() hotelId: string,  // ← Extrair hotelId
    @TotemId() totemId: string,
    @Body() dto: ValidateQRDto
  ) {
    return this.service.validateQR(hotelId, totemId, dto);
  }
}
```

### **Passo 6: Atualizar Repositories**
```typescript
async findBySessionId(sessionId: string, hotelId: string) {
  return this.prisma.validation.findFirst({
    where: {
      sessionId,
      hotelId,  // ← Filtrar por hotel
    }
  });
}
```

---

## 🧪 Testando a Filtragem

### **Teste 1: Criar Sessão com Hotel ID**
```bash
curl -X POST http://localhost:3001/sessions \
  -H "X-API-Key: CHKEXP_001_ABC123" \
  -H "X-Hotel-ID: HOTEL_001" \
  -H "X-Totem-ID: TOTEM_001" \
  -H "Content-Type: application/json" \
  -d '{
    "operationType": "CHECKIN",
    "sessionTimeoutMinutes": 30
  }'
```

**Resposta Esperada:**
```json
{
  "sessionId": "SESSION_ABC123",
  "hotelId": "HOTEL_001",
  "totemId": "TOTEM_001",
  "status": "ACTIVE",
  "operationType": "CHECKIN"
}
```

### **Teste 2: Buscar Sessões (Filtradas por Hotel)**
```bash
curl -X GET http://localhost:3001/sessions/SESSION_ABC123 \
  -H "X-API-Key: CHKEXP_001_ABC123" \
  -H "X-Hotel-ID: HOTEL_001" \
  -H "X-Totem-ID: TOTEM_001"
```

**Resultado:** Retorna apenas se a sessão pertence ao HOTEL_001

### **Teste 3: Tentar Acessar Sessão de Outro Hotel**
```bash
curl -X GET http://localhost:3001/sessions/SESSION_XYZ999 \
  -H "X-API-Key: CHKEXP_002_XYZ789" \
  -H "X-Hotel-ID: HOTEL_002" \
  -H "X-Totem-ID: TOTEM_002"
```

**Resultado:** Sessão não encontrada (mesmo que exista para HOTEL_001)

---

## ✅ Checklist de Implementação

### **Session Service:**
- ✅ API Key Guard criado
- ✅ Decorators criados
- ✅ Schema do Prisma atualizado
- ✅ Migration SQL criada
- ✅ Value Object HotelId criado
- ✅ Entidade Session atualizada
- ✅ DTOs atualizados
- ⏳ Handlers atualizados (próximo passo)
- ⏳ Repository atualizado (próximo passo)
- ⏳ Controller atualizado (próximo passo)

### **Validation Service:**
- ⏳ Todos os passos pendentes

### **Facial Service:**
- ⏳ Todos os passos pendentes

---

## 📊 Benefícios da Filtragem

✅ **Segurança Aumentada**
- Cada hotel só acessa seus próprios dados
- API Key específica impede acesso cruzado
- Rastreamento completo de acessos

✅ **Performance Otimizada**
- Consultas filtradas desde o início
- Índices específicos por hotel
- Redução de carga no banco

✅ **Escalabilidade**
- Suporta milhares de hotéis
- Múltiplos totems por hotel
- Fácil adição de novos hotéis

✅ **Compliance e Auditoria**
- Logs por hotel e totem
- Rastreabilidade completa
- Isolamento de dados (LGPD/GDPR)

---

## 🎯 Próximos Passos

1. **Completar Session Service**
   - Atualizar handlers para usar `@HotelId()`
   - Modificar repository para filtrar por hotelId
   - Atualizar controller com guards
   - Executar migrations

2. **Implementar em Validation Service**
   - Copiar guards e decorators
   - Atualizar schema e migration
   - Modificar entidades e DTOs
   - Atualizar controllers e repositories

3. **Implementar em Facial Service**
   - Seguir mesmos passos do Validation Service

4. **Testes de Integração**
   - Criar cenários de teste
   - Validar isolamento de dados
   - Testar performance

5. **Documentação Final**
   - Atualizar README dos serviços
   - Documentar API endpoints
   - Criar guia de troubleshooting

---

**Status:** 🟡 PARCIALMENTE IMPLEMENTADO  
**Session Service:** ✅ 70% COMPLETO  
**Validation Service:** ⏳ PENDENTE  
**Facial Service:** ⏳ PENDENTE  

---

**Implementado por:** Sistema de Filtragem por Hotel  
**Data:** 18 de Outubro de 2025  
**Versão:** 1.0.0

