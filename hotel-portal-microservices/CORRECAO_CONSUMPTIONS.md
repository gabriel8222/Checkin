# 🔧 Correção - Página de Consumos

## 🐛 Problema Identificado

**Erro:**
```
Error: ❌ Erro na requisição API: {}
at consumptionService.getConsumptions
```

**Causa Raiz:** 
O `consumption-service` (porta 4007) **NÃO está rodando**, mas deveria estar!

---

## ✅ Serviços Necessários para Consumos

| Serviço | Porta | Status | Função |
|---------|-------|--------|--------|
| Gateway | 3000 | ✅ Rodando | Proxy para todos os serviços |
| Consumption Service | 4007 | ❌ **NÃO RODANDO** | API de consumos |
| Auth Service | 4001 | ✅ Rodando | Autenticação |

---

## 🔍 Diagnóstico

### 1. Fluxo da Requisição

```
Frontend (3001) 
  → GET /api/v1/consumptions
    → Gateway (3000)
      → Proxy para consumption-service (4007)
        → ❌ ERRO: Connection refused (serviço não está rodando)
```

### 2. Configuração do Gateway

**Arquivo:** `gateway/src/modules/proxy/proxy.service.ts`

```typescript
{
  name: 'consumption',
  url: 'http://localhost:4007',  // ✅ Configuração correta
  timeout: 5000,
  retries: 3,
}
```

### 3. Configuração do Consumption Service

**Arquivo:** `consumption-service/src/main.ts`

```typescript
const port = configService.get('PORT') || 4007;  // ✅ Porta correta
app.setGlobalPrefix('api/v1');                   // ✅ Prefixo correto
```

### 4. Endpoint Existe

**Arquivo:** `consumption-service/src/modules/consumptions/controllers/consumptions.controller.ts`

```typescript
@Controller('consumptions')
export class ConsumptionsController {
  @Get()  // ✅ Endpoint GET /consumptions existe
  async findAll(@Query() filters: FindAllConsumptionsDto) {
    // ...
  }
}
```

**URL Final:** `http://localhost:4007/api/v1/consumptions` ✅

---

## 🛠️ Solução

### Opção 1: Reiniciar Todos os Serviços (RECOMENDADO)

```powershell
# Parar todos os serviços
Ctrl+C

# Limpar portas (se necessário)
Get-Process -Name node | Stop-Process -Force

# Iniciar novamente
npm run dev
```

**O que vai acontecer:**
- ✅ Gateway (porta 3000)
- ✅ Auth (porta 4001)
- ✅ Guest (porta 4003)
- ✅ Booking (porta 4002)
- ✅ Payment (porta 4004)
- ✅ Notification (porta 4005)
- ✅ Hotel Management (porta 4006)
- ✅ **Consumption (porta 4007)** ← Este vai iniciar agora!
- ✅ Communication (porta 4008)
- ✅ Financial (porta 4009)
- ✅ Frontend (porta 3001)

---

### Opção 2: Iniciar Apenas o Consumption Service

```powershell
# Em um novo terminal
cd hotel-portal-microservices\consumption-service
npm run start:dev
```

**Saída esperada:**
```
[Nest] 12345  - DD/MM/YYYY, HH:MM:SS     LOG [NestFactory] Starting Nest application...
[Nest] 12345  - DD/MM/YYYY, HH:MM:SS     LOG [InstanceLoader] AppModule dependencies initialized
...
[Nest] 12345  - DD/MM/YYYY, HH:MM:SS     LOG [Bootstrap] 🚀 Consumption Service running on port 4007
[Nest] 12345  - DD/MM/YYYY, HH:MM:SS     LOG [Bootstrap] 📚 API Documentation available at http://localhost:4007/api/docs
```

---

### Opção 3: Verificar se Há Algum Erro Impedindo a Inicialização

```powershell
cd hotel-portal-microservices\consumption-service
npm run start:dev
```

Se houver erro, você verá algo como:
```
❌ Error: Cannot find module 'X'
❌ Error: Port 4007 is already in use
❌ Error: Database connection failed
```

**Soluções para erros comuns:**

#### Erro: "Cannot find module"
```powershell
cd hotel-portal-microservices\consumption-service
npm install
npm run start:dev
```

#### Erro: "Port 4007 is already in use"
```powershell
# Encontrar e matar processo na porta 4007
netstat -ano | findstr :4007
# Anotar o PID e matar:
taskkill /PID <PID> /F
```

#### Erro: "Database connection failed"
```powershell
# Verificar se PostgreSQL está rodando
# Verificar string de conexão no .env
cd hotel-portal-microservices\consumption-service
cat .env | findstr DATABASE_URL
```

---

## 🧪 Teste de Verificação

### 1. Verificar se o Consumption Service Está Rodando

**PowerShell:**
```powershell
netstat -ano | findstr :4007
```

**Saída esperada:**
```
TCP    0.0.0.0:4007    0.0.0.0:0    LISTENING    12345
```

### 2. Testar Endpoint Diretamente

**PowerShell:**
```powershell
Invoke-WebRequest -Uri "http://localhost:4007/api/v1/health" -Method GET
```

**Saída esperada:**
```
StatusCode        : 200
StatusDescription : OK
Content           : {"status":"ok","timestamp":"..."}
```

### 3. Testar via Gateway

**PowerShell:**
```powershell
$token = "seu_jwt_token_aqui"
Invoke-WebRequest -Uri "http://localhost:3000/api/v1/consumptions" `
  -Headers @{"Authorization"="Bearer $token"} -Method GET
```

**Saída esperada:**
```
StatusCode : 200
Content    : {"data":[...],"meta":{...}}
```

### 4. Testar no Frontend

1. Acesse: http://localhost:3001/consumptions
2. **Console do Browser** deve mostrar:
```javascript
🔍 Fazendo requisição para: /consumptions?page=1&limit=10
✅ Resposta recebida: 200
```

3. A página deve carregar **sem erros**

---

## 📊 Estrutura da API de Consumptions

### GET /api/v1/consumptions

**Query Parameters:**
```typescript
{
  page?: number;        // Página atual (padrão: 1)
  limit?: number;       // Items por página (padrão: 10)
  guestId?: string;     // Filtrar por hóspede
  categoryId?: string;  // Filtrar por categoria
  status?: string;      // Filtrar por status (pending, confirmed, cancelled)
  dateFrom?: string;    // Data início (ISO)
  dateTo?: string;      // Data fim (ISO)
}
```

**Response:**
```typescript
{
  data: [
    {
      id: string;
      bookingId: string;
      guestId: string;
      itemName: string;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
      description?: string;
      status: 'pending' | 'confirmed' | 'cancelled';
      createdAt: string;
      updatedAt: string;
    }
  ],
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }
}
```

---

## 🔄 Fallback do Frontend

**O frontend já tem fallback implementado!**

**Arquivo:** `frontend/src/services/consumptionService.ts`

```typescript
async getConsumptions(filters: any = {}): Promise<any> {
  try {
    // Tenta buscar dados reais da API
    const response = await api.get(`/consumptions?${params.toString()}`);
    return response.data;
  } catch (error) {
    console.error('❌ Erro ao obter consumos:', error);
    // Retorna dados mock em caso de erro
    return this.getMockConsumptionData();  // ✅ Fallback
  }
}
```

**Dados Mock:**
- 3 consumos de exemplo
- Minibar, Lavanderia, Room Service
- Estrutura idêntica à API real

**Mas você quer dados reais, então precisa do consumption-service rodando!**

---

## 📝 Checklist de Resolução

- [ ] **1. Parar todos os serviços** (Ctrl+C)
- [ ] **2. Verificar se porta 4007 está livre**
  ```powershell
  netstat -ano | findstr :4007
  ```
- [ ] **3. Reiniciar todos os serviços**
  ```powershell
  npm run dev
  ```
- [ ] **4. Aguardar até ver no log:**
  ```
  🚀 Consumption Service running on port 4007
  ```
- [ ] **5. Verificar health check:**
  ```powershell
  Invoke-WebRequest -Uri "http://localhost:4007/api/v1/health"
  ```
- [ ] **6. Acessar página de consumos:**
  ```
  http://localhost:3001/consumptions
  ```
- [ ] **7. Verificar console do browser:**
  ```
  ✅ Resposta recebida: 200
  ```

---

## 🎯 Resultado Esperado

### Console do Consumption Service
```
[Nest] 12345 - 30/10/2025, 10:30:00   LOG [NestFactory] Starting Nest application...
[Nest] 12345 - 30/10/2025, 10:30:01   LOG [RoutesResolver] ConsumptionsController {/consumptions}:
[Nest] 12345 - 30/10/2025, 10:30:01   LOG [RouterExplorer] Mapped {/consumptions, GET} route
[Nest] 12345 - 30/10/2025, 10:30:01   LOG [RouterExplorer] Mapped {/consumptions, POST} route
[Nest] 12345 - 30/10/2025, 10:30:02   LOG [Bootstrap] 🚀 Consumption Service running on port 4007
```

### Console do Browser (Frontend)
```javascript
🔍 Fazendo requisição para: /consumptions?page=1&limit=10
✅ Resposta recebida: 200
{
  data: [...],
  meta: { total: 0, page: 1, limit: 10, totalPages: 0 }
}
```

### Página de Consumos
- ✅ Carrega sem erros
- ✅ Mostra lista de consumos (vazia se banco estiver vazio)
- ✅ Botões funcionando
- ✅ Filtros funcionando
- ✅ Paginação funcionando

---

## 🚨 Troubleshooting

### Problema: Consumption Service não inicia

**Causa possível:** Dependências não instaladas

**Solução:**
```powershell
cd hotel-portal-microservices\consumption-service
npm install
npm run start:dev
```

---

### Problema: Porta 4007 em uso

**Causa:** Outro processo usando a porta

**Solução:**
```powershell
netstat -ano | findstr :4007
taskkill /PID <PID> /F
npm run start:dev
```

---

### Problema: Erro de conexão com banco

**Causa:** PostgreSQL não está rodando ou string de conexão incorreta

**Solução:**
```powershell
# Verificar PostgreSQL
docker ps | findstr postgres

# Se não estiver rodando:
docker-compose up -d postgres

# Verificar .env
cd hotel-portal-microservices\consumption-service
cat .env
```

**Variável esperada:**
```
DATABASE_URL="postgresql://user:password@localhost:5432/consumption_db"
```

---

### Problema: Frontend ainda mostra erro

**Causa:** Cache do browser ou token JWT expirado

**Solução:**
1. **Limpar cache do browser:** F12 → Network → Disable cache
2. **Fazer logout e login novamente**
3. **Hard refresh:** Ctrl+Shift+R

---

## 📚 Recursos Adicionais

### Documentação da API
- **Swagger UI:** http://localhost:4007/api/docs
- **Health Check:** http://localhost:4007/api/v1/health
- **Metrics:** http://localhost:4007/metrics

### Logs
```powershell
# Ver apenas logs do consumption-service
npm run dev | Select-String "consumption"
```

---

**Data:** 30/10/2025  
**Status:** ✅ Solução documentada  
**Próximo Passo:** Reiniciar serviços e verificar se consumption-service inicia

