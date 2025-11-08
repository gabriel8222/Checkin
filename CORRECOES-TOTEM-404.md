# Correções dos Erros 404 do Totem

## 🔧 Problemas Identificados

O totem estava recebendo erros 404 porque:

1. **URLs incorretas**: Frontend chamava `/totem/...` mas backend espera `/api/v1/totem/...`
2. **Rotas faltando** no backend (Session Service)
3. **Porta incorreta**: Session Service estava na porta 3001 em vez de 5001
4. **URL do Hotel Service sem `/api/v1`**

## ✅ Correções Aplicadas

### 1. Frontend - URLs Corrigidas (`totem-frontend/src/services/api.ts`)

Todas as chamadas agora usam `/api/v1/totem/...`:

- ✅ `/api/v1/totem/session/create` (era `/totem/session/create`)
- ✅ `/api/v1/totem/session/:sessionId` (era `/totem/session/:sessionId`)
- ✅ `/api/v1/totem/checkout/data` (era `/totem/checkout/data`)
- ✅ `/api/v1/totem/checkin/completed` (era `/totem/checkin/completed`)
- ✅ `/api/v1/totem/checkout/completed` (era `/totem/checkout/completed`)
- ✅ `/api/v1/totem/card/encode` (era `/totem/card/encode`)
- ✅ `/api/v1/totem/print/receipt` (era `/totem/print/receipt`)
- ✅ `/api/v1/totem/guest/:guestId` (era `/totem/guest/:guestId`)
- ✅ `/api/v1/totem/hotel/:hotelId` (era `/totem/hotel/:hotelId`)
- ✅ `/api/v1/totem/reservation/:code` (era `/totem/reservation/:code`)

### 2. Backend - Rotas Adicionadas (`session-service/src/presentation/controllers/totem.controller.ts`)

Rotas implementadas:

- ✅ `POST /api/v1/totem/session/create` - Criar sessão
- ✅ `GET /api/v1/totem/session/:sessionId` - Obter dados da sessão
- ✅ `GET /api/v1/totem/checkout/data` - Obter dados do checkout
- ✅ `POST /api/v1/totem/checkin/completed` - Finalizar check-in
- ✅ `POST /api/v1/totem/checkout/completed` - Finalizar check-out
- ✅ `POST /api/v1/totem/card/encode` - Codificar cartão NFC
- ✅ `POST /api/v1/totem/print/receipt` - Imprimir recibo

### 3. Session Service - Configuração

- ✅ Porta alterada de 3001 para 5001 (`.env`)
- ✅ Dependências instaladas:
  - `axios`
  - `@types/minimatch`
- ✅ URL do Hotel Management Service corrigida: `http://localhost:4006/api/v1`

### 4. Frontend - Orientação Landscape

- ✅ `app.config.js`: `orientation: "landscape"`
- ✅ `app.json`: `orientation: "landscape"`

## 🚀 Próximos Passos

### 1. Reiniciar Session Service

Se o Session Service não pegou as mudanças automaticamente:

```powershell
# Parar o processo Node.js rodando na porta 5001
Get-Process node | Where-Object { $_.Id -eq (Get-NetTCPConnection -LocalPort 5001 -ErrorAction SilentlyContinue).OwningProcess } | Stop-Process -Force

# Reiniciar
cd CheckInExpress/totem-microservices/session-service
npm run start:dev
```

### 2. Reiniciar Totem Frontend (Expo)

```powershell
# Pressione Ctrl+C no terminal do Expo

# Reinicie com cache limpo
cd CheckInExpress/totem-microservices/totem-frontend
npx expo start --clear --lan
```

### 3. Verificar Rotas

```powershell
# Testar endpoint de hotéis
curl http://localhost:5001/api/v1/totem/hotels

# Testar criar sessão
curl http://localhost:5001/api/v1/totem/session/create -Method POST -Body '{"operationType":"CHECKIN","totemId":"TEST","timestamp":"2025-11-03"}' -ContentType "application/json"

# Ver todas as rotas disponíveis
curl http://localhost:5001/api/docs
```

## 📋 Status Esperado

Após as correções:

- ✅ Session Service rodando em `http://localhost:5001`
- ✅ Todas as rotas `/api/v1/totem/*` funcionando
- ✅ Totem conseguindo:
  - Listar hotéis
  - Criar sessões
  - Buscar dados de checkout
  - Processar check-in/check-out
  - Codificar cartões
  - Imprimir recibos
- ✅ Todas as telas em modo landscape

## 🔍 Verificação de Funcionamento

Execute no totem e verifique os logs:

**Sucesso:**
```
LOG  [HotelService] Hotéis recebidos: {"success":true,"data":[...]}
LOG  [SessionService] Sessão criada: {...}
```

**Erro (se ainda houver):**
```
ERROR API Error: {"error": "Not Found", "message": "Cannot POST ..."}
```

Se ainda houver erros 404, verifique:
1. Session Service está rodando na porta 5001?
2. As rotas foram compiladas corretamente?
3. O Expo foi reiniciado com `--clear`?


