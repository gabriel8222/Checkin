# 🎯 Instruções Finais - Totem CheckIn Express

## 📋 Ordem de Execução Completa

### 1. **Iniciar Serviços Backend** 

```powershell
# Verificar quais serviços estão rodando
.\verificar-servicos.ps1

# Se houver serviços inativos, iniciar todos:
.\start-all-single-terminal.ps1
```

**Serviços CRÍTICOS para o totem:**
- ✅ Hotel Management Service (porta 4006)
- ✅ Booking Service (porta 4002)
- ✅ Session Service (porta 5001)

### 2. **Popular Banco de Dados**

```powershell
cd hotel-portal-microservices/booking-service
.\setup-seed.ps1
```

**Anote os IDs e CPFs exibidos!**

### 3. **Limpar Cache do Expo**

```powershell
cd CheckInExpress/totem-microservices/totem-frontend

# Opção A: Script automático
.\limpar-cache.ps1

# Opção B: Manual
npx expo start --clear --lan
```

### 4. **Conectar Dispositivo**

- Abrir Expo Go no celular/tablet
- Escanear QR Code exibido no terminal
- Aguardar app carregar

## 🧪 Testar Fluxo Completo

### Teste 1: Check-in por Código

1. **No totem:** Selecione "Check-in"
2. **Clique:** "Inserir Número da Reserva"
3. **Digite:** Código exibido pelo seed (ex: `A1B2C3D4`)
4. **Clique:** "Buscar"
5. ✅ **Esperado:** Reserva encontrada → Avança para facial
6. ❌ **Se erro:** Verificar se seed foi executado

### Teste 2: Check-in por CPF

1. **No totem:** Selecione "Check-in"
2. **Clique:** "Inserir Número da Reserva"
3. **Digite CPF:** `12345678900`
4. **Veja formatação:** `123.456.789-00`
5. **Clique:** "Buscar"
6. ✅ **Esperado:** Hóspede encontrado → Reserva encontrada → Avança
7. ❌ **Se erro:** Verificar se CPF está no seed

### Teste 3: Código Inválido

1. **Digite:** `XXXXYYYY`
2. **Clique:** "Buscar"
3. ✅ **Esperado:** Alert "Reserva não encontrada"
4. ✅ **Modal permanece aberto**

### Teste 4: CPF Inválido

1. **Digite:** `00000000000`
2. **Formatação:** `000.000.000-00`
3. **Clique:** "Buscar"
4. ✅ **Esperado:** Alert "CPF não encontrado no sistema"
5. ✅ **Modal permanece aberto**

### Teste 5: Câmera Facial

1. Após validar reserva
2. ✅ **Esperado:** Câmera QR desmonta
3. ✅ **Logs:** "Tela perdeu foco - DESMONTANDO câmera QR"
4. ✅ **Aguarda 800ms**
5. ✅ **Logs:** "Ativando câmera facial após delay"
6. ✅ **Preview aparece**
7. ✅ **Logs:** "Câmera PRONTA para captura"
8. ✅ **Sem erro "instance running"**

## 📊 Dados de Teste (Após Seed)

### CPFs Válidos:

| Hóspede | CPF | Hotel | Status |
|---------|-----|-------|--------|
| João Silva | 123.456.789-00 | SP | confirmed (check-in) |
| Maria Santos | 987.654.321-00 | RJ | confirmed (check-in) |
| Carlos Oliveira | 456.789.123-00 | BSB | confirmed (check-in) |
| Ana Costa | 321.654.987-00 | SP | checked-in (check-out) |
| Pedro Almeida | 789.123.456-00 | RJ | checked-in (check-out) |

### Códigos Válidos:

Serão exibidos pelo seed. Formato: `a1b2c3d4-e5f6-7890-abcd-ef1234567890`

**Use os primeiros 8 caracteres:** `A1B2C3D4`

## 🔍 Logs Esperados

### Busca por CPF (Sucesso):

**Frontend:**
```
LOG [QRScanner] Validando entrada manual: {cpf: "123.456.789-00"}
LOG [ValidationService] Validando código no banco: 123.456.789-00
LOG [ValidationService] Resposta da API: {success: true, data: {...}}
```

**Backend:**
```
LOG Fetching booking by code: 12345678900
LOG Code is CPF, searching by guest document: 12345678900
LOG Guest found by CPF: João Silva (ID: xxx)
LOG Booking found by CPF: a1b2... - Status: confirmed
```

### Busca por Código (Sucesso):

**Frontend:**
```
LOG [QRScanner] Validando entrada manual: {reservationCode: "A1B2C3D4"}
LOG [ValidationService] Validando código no banco: A1B2C3D4
LOG [ValidationService] Resposta da API: {success: true}
```

**Backend:**
```
LOG Fetching booking by code: A1B2C3D4
LOG Searching by booking ID: a1b2c3d4-...
LOG Booking found by ID: a1b2... - Status: confirmed
```

### Câmera Facial:

```
LOG [QRScanner] Tela perdeu foco - DESMONTANDO câmera QR completamente
LOG [QRScanner] Limpando referência da câmera
LOG [FacialCapture] Tela ganhou foco - aguardando desmontagem...
LOG [FacialCapture] Ativando câmera facial após delay de segurança
LOG [FacialCapture] Verificando permissões da câmera...
LOG [FacialCapture] Permissão já concedida
LOG [FacialCapture] ✅ Câmera PRONTA para captura
```

## ⚠️ Troubleshooting

### Erro: "Cannot POST /api/v1/totem/session/create"

**Causa:** Session Service não está rodando ou não está na porta 5001

**Solução:**
```powershell
cd CheckInExpress/totem-microservices/session-service
npm run start:dev
```

### Erro: "Reserva não encontrada"

**Causa:** Banco não foi populado ou código inválido

**Solução:**
```powershell
cd hotel-portal-microservices/booking-service
.\setup-seed.ps1
```

### Câmera Preta/Não Inicializa

**Causa:** Conflito de câmeras ou cache

**Solução:**
```powershell
# Fechar app no dispositivo
# Limpar cache
cd CheckInExpress/totem-microservices/totem-frontend
npx expo start --clear --lan
# Reabrir app
```

### "Camera instance running"

**Causa:** Delay insuficiente entre telas

**Solução:**
- Já corrigido com delay de 800ms
- Se persistir, aumentar para 1000ms no código

## ✅ Checklist Final

- [x] Validação real implementada
- [x] Modo de teste removido
- [x] Busca por código OU CPF
- [x] Formatação automática de CPF
- [x] Mensagens de erro específicas
- [x] Câmera com delay de 800ms
- [x] useFocusEffect em ambas as telas
- [x] Logs detalhados
- [x] Seed com foto facial vinculada
- [x] Script de verificação de serviços
- [ ] ⚠️ **Serviços rodando (4006, 4002, 5001)**
- [ ] ⚠️ **Banco populado com seed**
- [ ] ⚠️ **Cache do Expo limpo**

## 🚀 Quick Start

```powershell
# 1. Verificar serviços
.\verificar-servicos.ps1

# 2. Iniciar serviços (se necessário)
.\start-all-single-terminal.ps1

# 3. Popular banco
cd hotel-portal-microservices/booking-service
.\setup-seed.ps1
cd ..\..

# 4. Limpar cache e iniciar Expo
cd CheckInExpress/totem-microservices/totem-frontend
npx expo start --clear --lan
```

Pronto para testar! 🎉


