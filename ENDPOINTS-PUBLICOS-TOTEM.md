# 🔓 Endpoints Públicos para o Totem

## 🎯 Problema Identificado

O **Booking Service** tem `@UseGuards(JwtAuthGuard)` em TODOS os endpoints, exigindo token JWT para acessar.

O **totem não tem autenticação JWT**, então recebia erro 401/403.

## ✅ Solução Implementada

Criados **endpoints públicos** específicos para o totem no Booking Service.

### Arquivo Criado: `booking-service/src/modules/totem/totem.controller.ts`

```typescript
@Controller('totem') // SEM @UseGuards(JwtAuthGuard)
export class TotemController {
  // Endpoints PÚBLICOS (sem autenticação)
}
```

## 📋 Endpoints Públicos Criados

### 1. **POST `/totem/booking/lookup`**

**Descrição:** Busca reserva por código ou CPF

**Body:**
```json
{
  "reservationCode": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "cpf": "123.456.789-00" // opcional
}
```

**Lógica:**
- Se `reservationCode` for CPF (11 dígitos) → Busca hóspede → Busca reservas
- Se for UUID → Busca reserva por ID
- Valida status `confirmed` para check-in

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "...",
    "hotelId": "...",
    "roomId": "...",
    "guestId": "...",
    "checkIn": "2025-11-03T00:00:00.000Z",
    "checkOut": "2025-11-10T00:00:00.000Z",
    "status": "confirmed",
    "room": { "number": "101", ... },
    "guest": { "name": "João Silva", "document": "123.456.789-00", ... },
    "hotel": { "name": "Hotel SP", ... }
  },
  "message": "Reserva encontrada"
}
```

**Erros:**
- `404` - "CPF não encontrado no sistema"
- `404` - "Nenhuma reserva confirmada encontrada para este CPF"
- `404` - "Reserva não encontrada"

### 2. **GET `/totem/bookings/:id`**

**Descrição:** Busca reserva por ID (endpoint público)

**Params:**
- `id` - UUID da reserva

**Response:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Reserva encontrada"
}
```

### 3. **GET `/totem/guests/:id`**

**Descrição:** Busca hóspede por ID (endpoint público)

**Params:**
- `id` - UUID do hóspede

**Response:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Hóspede encontrado"
}
```

## 🔄 Fluxo Atualizado

### Session Service (Totem Backend):

```typescript
// ANTES: Chamava endpoints com autenticação
await this.httpClient.get(`${this.bookingServiceUrl}/guests/search`); // ❌ 401

// DEPOIS: Chama endpoints públicos
await this.httpClient.post(`${this.bookingServiceUrl}/totem/booking/lookup`); // ✅ 200
```

### Busca por CPF:

```
1. Frontend envia: "123.456.789-00"
2. Session Service detecta: é CPF (11 dígitos)
3. Session Service chama: POST /totem/booking/lookup {reservationCode: "12345678900"}
4. Booking Service (TotemController):
   a. Detecta que é CPF
   b. Busca hóspede: GuestsService.searchGuests("12345678900")
   c. Busca reservas: BookingsService.findAll({guestId, status: "confirmed"})
   d. Retorna primeira reserva
5. Session Service retorna para frontend
6. Frontend avança para facial
```

### Busca por Código:

```
1. Frontend envia: "A1B2C3D4"
2. Session Service detecta: não é CPF
3. Session Service chama: GET /totem/bookings/a1b2c3d4-...
4. Booking Service (TotemController):
   a. Busca reserva: BookingsService.findOne(id)
   b. Retorna reserva
5. Session Service retorna para frontend
6. Frontend avança para facial
```

## 🔐 Segurança

### Endpoints Públicos (Totem):
- ✅ `/totem/booking/lookup` - Somente leitura
- ✅ `/totem/bookings/:id` - Somente leitura
- ✅ `/totem/guests/:id` - Somente leitura
- ⚠️ **Sem modificação de dados**
- ⚠️ **Rate limiting** aplicado (100 req/min)

### Endpoints Autenticados (Portal Web):
- 🔒 `/bookings` - Requer JWT
- 🔒 `/guests` - Requer JWT
- 🔒 Modificações (POST, PUT, DELETE) - Requer JWT

## 📊 Estrutura de Módulos

```
booking-service/
├── modules/
│   ├── bookings/
│   │   ├── controllers/
│   │   │   └── bookings.controller.ts (@UseGuards - AUTENTICADO)
│   │   ├── services/
│   │   │   └── bookings.service.ts
│   │   └── bookings.module.ts (exports BookingsService)
│   ├── guests/
│   │   ├── controllers/
│   │   │   └── guests.controller.ts (SEM @UseGuards - PÚBLICO)
│   │   ├── services/
│   │   │   └── guests.service.ts
│   │   └── guests.module.ts (exports GuestsService)
│   └── totem/
│       ├── controllers/
│       │   └── totem.controller.ts (SEM @UseGuards - PÚBLICO)
│       ├── services/
│       │   └── totem.service.ts
│       └── totem.module.ts (imports Bookings + Guests)
```

## 🧪 Como Testar

### 1. **Testar Endpoint Público Diretamente**

```powershell
# Buscar por CPF
curl -X POST http://localhost:4002/totem/booking/lookup `
  -H "Content-Type: application/json" `
  -d '{"reservationCode":"12345678900"}'

# Buscar por ID
curl http://localhost:4002/totem/bookings/a1b2c3d4-e5f6-7890-abcd-ef1234567890
```

### 2. **Ver Logs do Booking Service**

```powershell
# Se rodando via Docker
docker logs booking-service -f

# Se rodando via npm
# Ver console onde rodou npm run start:dev
```

**Logs esperados:**
```
LOG Totem booking lookup - Code: 12345678900, CPF: N/A
LOG Searching by CPF: 12345678900
LOG Guest found: João Silva (xxx-yyy-zzz)
LOG Booking found by CPF: a1b2c3d4-...
```

### 3. **Testar no Totem**

Agora quando digitar CPF no totem, os logs devem mostrar:

**Frontend:**
```
LOG [ValidationService] Validando código de reserva no banco: 123.456.789-00
```

**Session Service:**
```
LOG Fetching booking by code: 12345678900
LOG Code is CPF, searching by guest document: 12345678900
```

**Booking Service:**
```
LOG Totem booking lookup - Code: 12345678900
LOG Searching by CPF: 12345678900
LOG Guest found: João Silva
LOG Booking found by CPF: a1b2c3d4-...
```

**Frontend (Sucesso):**
```
LOG [ValidationService] Resposta da API: {success: true, data: {...}}
LOG [QRScanner] Resultado da validação: {success: true}
```

## ⚠️ Importante

### Serviços DEVEM Estar Rodando:

```powershell
# Verificar
.\verificar-servicos.ps1

# Deve mostrar:
[OK] Booking Service - Porta 4002 - ATIVO
[OK] Session Service - Porta 5001 - ATIVO
```

### Banco DEVE Estar Populado:

```powershell
cd hotel-portal-microservices/booking-service
.\setup-seed.ps1
```

## 🎯 Resultado Esperado

Agora o totem consegue:
- ✅ Buscar reservas sem autenticação JWT
- ✅ Buscar por código OU CPF
- ✅ Validar dados no banco REAL
- ✅ Bloquear códigos/CPFs inválidos
- ✅ Avançar somente com reserva válida

## 📝 Checklist

- [x] Endpoints públicos criados
- [x] TotemController implementado
- [x] TotemModule atualizado
- [x] Session Service usa endpoints públicos
- [x] Frontend chama API real
- [ ] ⚠️ **Booking Service rodando (porta 4002)**
- [ ] ⚠️ **Session Service rodando (porta 5001)**
- [ ] ⚠️ **Banco populado com seed**

Execute os serviços e teste! 🚀


