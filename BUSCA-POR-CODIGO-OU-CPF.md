# 🔍 Busca de Reserva por Código ou CPF

## ✅ Funcionalidades Implementadas

### 1. **Modal com Dois Campos**

O modal de entrada manual agora possui:

```
┌─────────────────────────────────────┐
│          Buscar Reserva             │
│                                     │
│ Preencha pelo menos um dos          │
│ campos abaixo:                      │
│                                     │
│ Código da Reserva                   │
│ ┌───────────────────────────────┐   │
│ │ Ex: A1B2C3D4 ou completo      │   │
│ └───────────────────────────────┘   │
│                                     │
│ ──────────── OU ────────────────   │
│                                     │
│ CPF do Hóspede                      │
│ ┌───────────────────────────────┐   │
│ │ 123.456.789-00                │   │
│ └───────────────────────────────┘   │
│                                     │
│  [Cancelar]          [Buscar]       │
└─────────────────────────────────────┘
```

### 2. **Formatação Automática de CPF**

**Enquanto o usuário digita:**
- `1` → `1`
- `123` → `123`
- `1234` → `123.4`
- `123456` → `123.456`
- `1234567` → `123.456.7`
- `123456789` → `123.456.789`
- `12345678900` → `123.456.789-00` ✅

**Limitações:**
- Máximo 11 dígitos (14 com formatação)
- Teclado numérico
- Remove caracteres não numéricos

### 3. **Backend - Lógica de Busca Inteligente**

```typescript
// Limpa formatação
const cleanCode = input.replace(/[.-\s]/g, '');

// Verifica se é CPF (11 dígitos)
if (/^\d{11}$/.test(cleanCode)) {
  // É CPF → Buscar hóspede → Buscar reservas
} else {
  // É código → Buscar reserva por ID
}
```

#### Busca por CPF:
1. Busca hóspede: `GET /guests/search?q=12345678900`
2. Valida se encontrou
3. Busca reservas: `GET /bookings?guestId=[ID]&status=confirmed`
4. Retorna primeira reserva confirmada

#### Busca por Código:
1. Busca direta: `GET /bookings/[ID]`
2. Retorna reserva

### 4. **Mensagens de Erro Específicas**

| Cenário | Mensagem |
|---------|----------|
| Nenhum campo preenchido | "Campos Vazios - Preencha código ou CPF" |
| CPF não encontrado | "CPF não encontrado no sistema" |
| CPF sem reserva confirmada | "Nenhuma reserva confirmada encontrada para este CPF" |
| Código inválido | "Reserva não encontrada" |
| Erro de conexão | "Erro de Conexão - Verifique sua conexão" |

## 🔄 Fluxos de Uso

### Fluxo 1: Busca por Código (8 caracteres)

1. Usuário abre modal
2. Digite código: `A1B2C3D4`
3. Deixa CPF vazio
4. Clica "Buscar"
5. ✅ Sistema busca no banco: `GET /bookings/a1b2c3d4-...`
6. ✅ Encontra reserva
7. ✅ Cria sessão
8. ✅ Avança para validação facial

### Fluxo 2: Busca por CPF

1. Usuário abre modal
2. Deixa código vazio
3. Digite CPF: `12345678900`
   - Formatado para: `123.456.789-00`
4. Clica "Buscar"
5. ✅ Sistema busca hóspede: `GET /guests/search?q=12345678900`
6. ✅ Encontra: João Silva
7. ✅ Busca reservas: `GET /bookings?guestId=[ID]&status=confirmed`
8. ✅ Encontra reserva confirmada
9. ✅ Cria sessão
10. ✅ Avança para validação facial

### Fluxo 3: Código Inválido

1. Usuário digita: `XXXXYYYY`
2. Clica "Buscar"
3. ❌ Sistema não encontra no banco
4. ❌ Alert: "Reserva não encontrada"
5. ❌ Modal permanece aberto
6. ✅ Usuário pode corrigir

### Fluxo 4: CPF Inválido

1. Usuário digita: `000.000.000-00`
2. Clica "Buscar"
3. ❌ Hóspede não encontrado
4. ❌ Alert: "CPF não encontrado no sistema"
5. ❌ Modal permanece aberto
6. ✅ Usuário pode corrigir

### Fluxo 5: CPF sem Reserva Confirmada

1. Usuário digita CPF válido
2. Hóspede existe
3. ❌ Mas sem reservas com status `confirmed`
4. ❌ Alert: "Nenhuma reserva confirmada encontrada para este CPF"
5. ❌ Modal permanece aberto

## 📊 Dados de Teste (Após Seed)

### Códigos Válidos para Check-in:

| Hóspede | CPF | Código (8 chars) | Status |
|---------|-----|------------------|--------|
| João Silva | 123.456.789-00 | [Será exibido pelo seed] | confirmed |
| Maria Santos | 987.654.321-00 | [Será exibido pelo seed] | confirmed |
| Carlos Oliveira | 456.789.123-00 | [Será exibido pelo seed] | confirmed |

### Códigos Válidos para Check-out:

| Hóspede | CPF | Código (8 chars) | Status |
|---------|-----|------------------|--------|
| Ana Costa | 321.654.987-00 | [Será exibido pelo seed] | checked-in |
| Pedro Almeida | 789.123.456-00 | [Será exibido pelo seed] | checked-in |

## 🎯 Validações no Backend

### Web Integration Service (Totem):

1. **Detecta se é CPF:**
   - Remove formatação
   - Verifica regex: `/^\d{11}$/`

2. **Busca Hóspede:**
   - `GET /guests/search?q=[CPF]`
   - Valida se encontrou

3. **Busca Reservas:**
   - `GET /bookings?guestId=[ID]&status=confirmed`
   - Pega primeira reserva

4. **Retorna ou Erro:**
   - Sucesso: Dados da reserva
   - Erro: Mensagem específica

## 🧪 Como Testar

### 1. Popular Banco
```powershell
cd hotel-portal-microservices/booking-service
.\setup-seed.ps1
```

### 2. Anotar IDs e CPFs
O seed exibirá:
```
👤 Hóspede: João Silva (CPF: 123.456.789-00)
🔑 ID da Reserva: a1b2c3d4-e5f6-7890-abcd-ef1234567890
```

### 3. Testar no Totem

#### Teste A: Por Código
- Abrir modal
- Digite: `A1B2C3D4`
- Buscar
- ✅ Deve encontrar

#### Teste B: Por CPF
- Abrir modal
- Digite: `12345678900`
- Veja formatação: `123.456.789-00`
- Buscar
- ✅ Deve encontrar

#### Teste C: Código Inválido
- Digite: `XXXXYYYY`
- Buscar
- ❌ Erro: "Reserva não encontrada"

#### Teste D: CPF Inválido
- Digite: `00000000000`
- Formatação: `000.000.000-00`
- Buscar
- ❌ Erro: "CPF não encontrado no sistema"

## 📋 Logs Esperados

### Busca por CPF (Sucesso):
```
LOG [QRScanner] Validando entrada manual: {reservationCode: "", cpf: "123.456.789-00"}
LOG [ValidationService] Validando código de reserva no banco: 123.456.789-00
LOG Fetching booking by code: 12345678900
LOG Code is CPF, searching by guest document: 12345678900
LOG Guest found by CPF: João Silva (ID: xxx-yyy-zzz)
LOG Booking found by CPF: a1b2... - Guest: João Silva - Status: confirmed
```

### Busca por CPF (Erro - CPF não existe):
```
LOG Code is CPF, searching by guest document: 00000000000
WARN No guest found with CPF: 00000000000
ERROR Failed to fetch booking: CPF não encontrado no sistema
```

### Busca por CPF (Erro - Sem reserva):
```
LOG Guest found by CPF: João Silva
WARN No confirmed bookings for guest: xxx-yyy-zzz
ERROR Nenhuma reserva confirmada encontrada para este CPF
```

## ✅ Benefícios

1. **UX Melhorada:** Usuário pode usar código OU CPF
2. **Formatação Automática:** CPF fica sempre correto
3. **Validação Real:** Consulta banco de dados
4. **Mensagens Claras:** Erros específicos para cada caso
5. **Flexibilidade:** Aceita múltiplos formatos de entrada
6. **Segurança:** Valida se reserva existe antes de avançar

## 🎉 Resultado Final

O totem agora:
- ✅ Aceita código de reserva (8 ou 36 caracteres)
- ✅ Aceita CPF (com ou sem formatação)
- ✅ Formata CPF automaticamente
- ✅ Valida no banco de dados REAL
- ✅ Mostra erros específicos
- ✅ Não aceita códigos/CPFs inválidos
- ✅ Interface clara com divisor "OU"


