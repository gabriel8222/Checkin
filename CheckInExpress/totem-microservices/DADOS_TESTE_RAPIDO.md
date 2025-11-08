# 🚀 Dados de Teste - Referência Rápida

## ⚡ Setup Rápido

### 1. Popular Banco de Dados (Backend - Mobile App)
```powershell
# Ir para a pasta do backend
cd CheckInExpress/backend

# Executar seed (cria hotéis, hóspedes, reservas, QR Codes, etc)
.\seed-database.ps1

# OU usando npm diretamente:
npm run db:seed
```

> **⚠️ IMPORTANTE:** Os dados são inseridos no banco do **backend** (aplicativo mobile), não nos microserviços do totem! O totem irá **consultar** esses dados.

### 2. Configurar Totem
- **Hotel:** Hotel Paradise Resort  
- **API Key:** `PARADISE_API_KEY_2024_PROD_XYZ123`

---

## 📱 Testar QR Code

### QR Code do João (Paradise Resort) ✅
```
QRCODE-JOAO-RES001-2024
```
- **Hóspede:** João Silva Santos
- **Reserva:** RES-PARA-2024-001
- **Quarto:** 101
- **Check-in:** HOJE

### QR Code do Pedro (Cidade Maravilhosa) ✅
```
QRCODE-PEDRO-RES001-2024
```
- **Hóspede:** Pedro Souza Lima
- **Reserva:** RES-CIDA-2024-001
- **Quarto:** 102
- **Check-in:** HOJE
- ⚠️ **DIFERENTE do hotel configurado** (para testar filtragem)

---

## 🏨 Hotéis Disponíveis

### 1. Hotel Paradise Resort
- **ID:** `550e8400-e29b-41d4-a716-446655440001`
- **API Key:** `PARADISE_API_KEY_2024_PROD_XYZ123`

### 2. Hotel Cidade Maravilhosa
- **ID:** `550e8400-e29b-41d4-a716-446655440002`
- **API Key:** `CIDADE_API_KEY_2024_PROD_ABC456`

### 3. Hotel Golden Beach
- **ID:** `550e8400-e29b-41d4-a716-446655440003`
- **API Key:** `GOLDEN_API_KEY_2024_PROD_DEF789`

---

## 🎯 Cenários de Teste

### ✅ Teste 1: Fluxo Completo Sucesso
1. Configurar totem: **Paradise Resort**
2. QR Code: `QRCODE-JOAO-RES001-2024`
3. Resultado: **SUCESSO** ✅

### ❌ Teste 2: Hotel Incompatível
1. Configurar totem: **Paradise Resort**
2. QR Code: `QRCODE-PEDRO-RES001-2024` (do Cidade Maravilhosa)
3. Resultado: **ERRO** - Hotel não corresponde ❌

---

## 🔑 API Keys de Teste

| Hotel                      | API Key                              |
|----------------------------|--------------------------------------|
| Hotel Paradise Resort      | `PARADISE_API_KEY_2024_PROD_XYZ123` |
| Hotel Cidade Maravilhosa   | `CIDADE_API_KEY_2024_PROD_ABC456`   |
| Hotel Golden Beach         | `GOLDEN_API_KEY_2024_PROD_DEF789`   |

---

## 🧑‍💼 Hóspedes de Teste

| Nome                  | Reserva           | QR Code                      | Hotel              | Check-in |
|-----------------------|-------------------|------------------------------|--------------------|----------|
| João Silva Santos     | RES-PARA-2024-001 | QRCODE-JOAO-RES001-2024      | Paradise Resort    | HOJE     |
| Maria Oliveira Costa  | RES-PARA-2024-002 | QRCODE-MARIA-RES002-2024     | Paradise Resort    | AMANHÃ   |
| Pedro Souza Lima      | RES-CIDA-2024-001 | QRCODE-PEDRO-RES001-2024     | Cidade Maravilhosa | HOJE     |

---

## 🔐 Templates Faciais (Azure Face API)

| Hóspede           | Face Template ID                                      | Confiança |
|-------------------|------------------------------------------------------|-----------|
| João Silva Santos | FACE_TEMPLATE_JOAO_BASE64_ENCODED_AZURE_FACE_ID_12345678  | 98%       |
| Maria Oliveira Costa | FACE_TEMPLATE_MARIA_BASE64_ENCODED_AZURE_FACE_ID_87654321 | 96%       |
| Pedro Souza Lima  | FACE_TEMPLATE_PEDRO_BASE64_ENCODED_AZURE_FACE_ID_11223344 | 97%       |

---

## 📊 Verificar Dados no Banco

### Consultar QR Codes
```sql
SELECT code, payload->'guestName' as guest, payload->'hotelId' as hotel 
FROM qr_codes 
WHERE is_active = true;
```

### Consultar Reservas de Hoje
```sql
SELECT r.reservation_number, u.full_name, h.name 
FROM reservations r
JOIN users u ON u.id = r.user_id
JOIN hotels h ON h.id = r.hotel_id
WHERE r.check_in_date = CURRENT_DATE;
```

### Consultar Templates Faciais
```sql
SELECT u.full_name, ui.face_template, ui.face_confidence
FROM user_identities ui
JOIN users u ON u.id = ui.user_id
WHERE ui.face_verified = true;
```

---

## 🔧 Comandos Úteis

### Conectar ao Banco (Backend)
```powershell
# Banco principal do backend (porta 5432)
$env:PGPASSWORD = "postgres123"
psql -h localhost -p 5432 -U postgres -d checkin_express
```

### Reiniciar Banco de Dados
```powershell
cd CheckInExpress/backend
docker-compose restart postgres
```

### Ver Logs do Session Service
```powershell
cd CheckInExpress/totem-microservices/session-service
npm run start:dev
```

---

## 📁 Estrutura de Bancos

| Serviço                    | Banco             | Porta | Descrição                        |
|----------------------------|-------------------|-------|----------------------------------|
| **Backend (Mobile App)**   | checkin_express   | 5432  | Dados principais (hotéis, hóspedes, reservas) |
| **Session Service (Totem)**| sessions_db       | 5434  | Sessões de check-in do totem     |

---

## 🎓 Como Funciona

1. **Backend (Mobile App)**: Armazena os dados principais (hotéis, hóspedes, reservas, QR Codes, templates faciais)
2. **Totem Microservices**: Consulta o backend para validar QR Codes e reconhecimento facial
3. **Session Service**: Gerencia sessões locais do totem (estado temporário)
4. **Validation Service**: Valida QR Codes consultando o backend
5. **Facial Service**: Valida faces usando Azure Face API e templates do backend

---

**💡 Dica:** Use o `GUIA_TESTES_COMPLETO.md` para instruções detalhadas de todos os cenários de teste!

