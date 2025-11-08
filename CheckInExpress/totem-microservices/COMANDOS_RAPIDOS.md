# ⚡ Comandos Rápidos - Copy & Paste

## 🚀 Setup Completo (Execute na Ordem)

### 1️⃣ Popular Banco de Dados
```powershell
cd "C:\Users\felip\OneDrive\Desktop\CheckInExpress NOVO\CheckInExpress\backend"
.\seed-database.ps1
```

### 2️⃣ Iniciar PostgreSQL (Backend)
```powershell
cd "C:\Users\felip\OneDrive\Desktop\CheckInExpress NOVO\CheckInExpress\backend"
docker-compose up -d postgres
```

### 3️⃣ Iniciar PostgreSQL (Totem - Sessions)
```powershell
cd "C:\Users\felip\OneDrive\Desktop\CheckInExpress NOVO\CheckInExpress\totem-microservices"
docker-compose up -d postgres-sessions
```

### 4️⃣ Iniciar Session Service
```powershell
cd "C:\Users\felip\OneDrive\Desktop\CheckInExpress NOVO\CheckInExpress\totem-microservices\session-service"
$env:DATABASE_URL = "postgresql://postgres:postgres123@localhost:5434/sessions_db?schema=public"
npm run start:dev
```

### 5️⃣ Iniciar Validation Service (Novo Terminal)
```powershell
cd "C:\Users\felip\OneDrive\Desktop\CheckInExpress NOVO\CheckInExpress\totem-microservices\validation-service"
npm run start:dev
```

### 6️⃣ Iniciar Facial Service (Novo Terminal)
```powershell
cd "C:\Users\felip\OneDrive\Desktop\CheckInExpress NOVO\CheckInExpress\totem-microservices\facial-service"
npm run start:dev
```

### 7️⃣ Iniciar Frontend (Novo Terminal)
```powershell
cd "C:\Users\felip\OneDrive\Desktop\CheckInExpress NOVO\CheckInExpress\totem-microservices\totem-frontend"
npm start
```

---

## 🔍 Verificação de Serviços

### Verificar se os serviços estão respondendo
```powershell
# Session Service
Invoke-WebRequest -Uri "http://localhost:3001/health" -UseBasicParsing

# Validation Service
Invoke-WebRequest -Uri "http://localhost:3002/health" -UseBasicParsing

# Facial Service
Invoke-WebRequest -Uri "http://localhost:3003/health" -UseBasicParsing
```

### Verificar portas em uso
```powershell
netstat -an | Select-String "3001|3002|3003|5432|5434|8081"
```

---

## 🗄️ Comandos de Banco de Dados

### Conectar ao Backend PostgreSQL
```powershell
$env:PGPASSWORD = "postgres123"
psql -h localhost -p 5432 -U postgres -d checkin_express
```

### Consultas Úteis (Dentro do psql)
```sql
-- Ver hotéis
SELECT id, name, cnpj FROM hotels;

-- Ver QR Codes ativos
SELECT code, payload->'guestName' as guest, payload->'hotelId' as hotel
FROM qr_codes WHERE is_active = true;

-- Ver reservas de hoje
SELECT r.reservation_number, u.full_name, h.name as hotel
FROM reservations r
JOIN users u ON u.id = r.user_id
JOIN hotels h ON h.id = r.hotel_id
WHERE r.check_in_date = CURRENT_DATE;

-- Ver templates faciais
SELECT u.full_name, ui.face_confidence, ui.validation_status
FROM user_identities ui
JOIN users u ON u.id = ui.user_id
WHERE ui.face_verified = true;

-- Sair do psql
\q
```

---

## 🔄 Reiniciar Tudo

### Parar todos os serviços
```powershell
# Parar containers Docker
cd "C:\Users\felip\OneDrive\Desktop\CheckInExpress NOVO\CheckInExpress\totem-microservices"
docker-compose down

cd "C:\Users\felip\OneDrive\Desktop\CheckInExpress NOVO\CheckInExpress\backend"
docker-compose down

# Parar processos Node (use Ctrl+C em cada terminal)
```

### Limpar e Reiniciar
```powershell
# Limpar cache do Expo
cd "C:\Users\felip\OneDrive\Desktop\CheckInExpress NOVO\CheckInExpress\totem-microservices\totem-frontend"
npx expo start -c

# Reinstalar node_modules (se necessário)
Remove-Item -Recurse -Force node_modules
npm install
```

---

## 📱 Dados para Testes no App

### Configuração do Totem
```
Hotel: Hotel Paradise Resort
API Key: PARADISE_API_KEY_2024_PROD_XYZ123
```

### QR Codes para Teste
```
Sucesso ✅: QRCODE-JOAO-RES001-2024
Erro ❌:    QRCODE-PEDRO-RES001-2024
```

---

## 🧪 Testes de API (PowerShell)

### Criar Sessão
```powershell
$headers = @{
    "X-API-Key" = "PARADISE_API_KEY_2024_PROD_XYZ123"
    "X-Hotel-ID" = "550e8400-e29b-41d4-a716-446655440001"
    "X-Totem-ID" = "totem-test-001"
    "Content-Type" = "application/json"
}

$body = @{
    operationType = "checkin"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3001/api/sessions" -Method POST -Headers $headers -Body $body -UseBasicParsing
```

### Validar QR Code
```powershell
$headers = @{
    "X-API-Key" = "PARADISE_API_KEY_2024_PROD_XYZ123"
    "X-Hotel-ID" = "550e8400-e29b-41d4-a716-446655440001"
    "X-Totem-ID" = "totem-test-001"
    "Content-Type" = "application/json"
}

$body = @{
    code = "QRCODE-JOAO-RES001-2024"
    sessionId = "SESSION_ID_AQUI"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3002/api/validation/qr" -Method POST -Headers $headers -Body $body -UseBasicParsing
```

---

## 🔧 Troubleshooting Rápido

### Resetar Configuração do Totem (AsyncStorage)
```javascript
// Execute no console do React Native Debugger ou crie um botão no app
import AsyncStorage from '@react-native-async-storage/async-storage';
AsyncStorage.clear();
```

### Ver logs em tempo real
```powershell
# Session Service logs
cd "C:\Users\felip\OneDrive\Desktop\CheckInExpress NOVO\CheckInExpress\totem-microservices\session-service"
Get-Content logs\combined.log -Wait -Tail 20

# Validation Service logs
cd "C:\Users\felip\OneDrive\Desktop\CheckInExpress NOVO\CheckInExpress\totem-microservices\validation-service"
Get-Content logs\combined.log -Wait -Tail 20
```

### Verificar se o PostgreSQL está rodando
```powershell
docker ps --filter "name=postgres"
```

### Reiniciar apenas o PostgreSQL
```powershell
cd "C:\Users\felip\OneDrive\Desktop\CheckInExpress NOVO\CheckInExpress\backend"
docker-compose restart postgres

cd "C:\Users\felip\OneDrive\Desktop\CheckInExpress NOVO\CheckInExpress\totem-microservices"
docker-compose restart postgres-sessions
```

---

## 🎯 Sequência Completa de Teste

### Copie e cole linha por linha:

```powershell
# 1. Popular banco
cd "C:\Users\felip\OneDrive\Desktop\CheckInExpress NOVO\CheckInExpress\backend"
npm run db:seed

# 2. Iniciar backend
docker-compose up -d postgres

# 3. Aguardar PostgreSQL
Start-Sleep -Seconds 20

# 4. Verificar saúde
$env:PGPASSWORD = "postgres123"
psql -h localhost -p 5432 -U postgres -d checkin_express -c "SELECT COUNT(*) FROM hotels;"

# 5. Iniciar Session Service (em um novo terminal)
# cd "C:\Users\felip\OneDrive\Desktop\CheckInExpress NOVO\CheckInExpress\totem-microservices\session-service"
# $env:DATABASE_URL = "postgresql://postgres:postgres123@localhost:5434/sessions_db?schema=public"
# npm run start:dev

# 6. Iniciar Validation Service (em outro terminal)
# cd "C:\Users\felip\OneDrive\Desktop\CheckInExpress NOVO\CheckInExpress\totem-microservices\validation-service"
# npm run start:dev

# 7. Iniciar Facial Service (em outro terminal)
# cd "C:\Users\felip\OneDrive\Desktop\CheckInExpress NOVO\CheckInExpress\totem-microservices\facial-service"
# npm run start:dev

# 8. Iniciar Frontend (em outro terminal)
# cd "C:\Users\felip\OneDrive\Desktop\CheckInExpress NOVO\CheckInExpress\totem-microservices\totem-frontend"
# npm start
```

---

## 📋 Checklist de Validação

Execute após iniciar tudo:

```powershell
# ✅ Backend PostgreSQL
docker ps | Select-String "checkin-postgres"

# ✅ Session PostgreSQL
docker ps | Select-String "postgres-sessions"

# ✅ Session Service
Invoke-WebRequest -Uri "http://localhost:3001/health" -UseBasicParsing

# ✅ Validation Service
Invoke-WebRequest -Uri "http://localhost:3002/health" -UseBasicParsing

# ✅ Facial Service
Invoke-WebRequest -Uri "http://localhost:3003/health" -UseBasicParsing

# ✅ Hotéis no banco
$env:PGPASSWORD = "postgres123"
psql -h localhost -p 5432 -U postgres -d checkin_express -c "SELECT name FROM hotels;"

# Se todos retornarem sucesso, está pronto! ✅
```

---

**💡 Dica:** Mantenha este arquivo aberto para referência rápida durante os testes!


