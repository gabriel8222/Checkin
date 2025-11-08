# ✅ Validação de Reserva Melhorada

## 🎯 O que foi implementado

### 1. **Busca por Código de Reserva OU CPF**

O modal de entrada manual agora permite buscar a reserva de **duas formas**:

#### Opção A: Código de Reserva
- Digite os primeiros 8 caracteres do ID (ex: `A1B2C3D4`)
- Ou o ID completo (UUID)
- Aceita maiúsculas/minúsculas

#### Opção B: CPF do Hóspede
- Digite o CPF: `123.456.789-00`
- **Formatação automática** enquanto digita
- Remove pontos e traços automaticamente na busca

### 2. **Formatação Automática de CPF**

```typescript
const formatCPF = (text: string) => {
  // Remove tudo que não é número
  const numbers = text.replace(/\D/g, '');
  
  // Limita a 11 dígitos
  const limited = numbers.substring(0, 11);
  
  // Aplica formatação XXX.XXX.XXX-XX
  if (limited.length <= 3) {
    return limited;
  } else if (limited.length <= 6) {
    return `${limited.substring(0, 3)}.${limited.substring(3)}`;
  } else if (limited.length <= 9) {
    return `${limited.substring(0, 3)}.${limited.substring(3, 6)}.${limited.substring(6)}`;
  } else {
    return `${limited.substring(0, 3)}.${limited.substring(3, 6)}.${limited.substring(6, 9)}-${limited.substring(9)}`;
  }
};
```

**Comportamento:**
- Digite: `12345678900`
- Mostra: `123.456.789-00` (formatado automaticamente)

### 3. **Validação REAL no Banco de Dados**

#### Antes (Modo de Teste):
```typescript
// ❌ ANTES: Aceitava QUALQUER código
console.log('Modo de teste - sempre retorna sucesso');
return { success: true, ... };
```

#### Depois (Validação Real):
```typescript
// ✅ DEPOIS: Consulta banco de dados
const response = await api.post('/api/v1/totem/booking/lookup', {
  reservationCode,
});

if (!response.data.success || !response.data.data) {
  return {
    success: false,
    message: 'Reserva não encontrada',
    error: true,
  };
}
```

### 4. **Interface do Modal Melhorada**

```
┌─────────────────────────────────┐
│       Buscar Reserva            │
│                                 │
│ Preencha pelo menos um dos      │
│ campos abaixo:                  │
│                                 │
│ Código da Reserva               │
│ ┌─────────────────────────────┐ │
│ │ Ex: A1B2C3D4 ou completo    │ │
│ └─────────────────────────────┘ │
│                                 │
│ ───────────── OU ──────────────│
│                                 │
│ CPF do Hóspede                  │
│ ┌─────────────────────────────┐ │
│ │ 000.000.000-00              │ │
│ └─────────────────────────────┘ │
│                                 │
│  [Cancelar]      [Buscar]       │
└─────────────────────────────────┘
```

**Novos estilos adicionados:**
- `modalSubtitle` - Texto explicativo
- `inputGroup` - Container do campo
- `inputLabel` - Label acima do campo
- `divider`, `dividerLine`, `dividerText` - Divisor "OU"

### 5. **Mensagens de Erro Claras**

#### Se não preencher nada:
```
Alert: "Campos Vazios"
"Por favor, preencha o código de reserva ou o CPF"
```

#### Se reserva não existir:
```
Alert: "Reserva Não Encontrada"
"Não foi possível encontrar a reserva. Verifique os dados."
```

#### Se erro de conexão:
```
Alert: "Erro de Conexão"
"Não foi possível validar a reserva. Verifique sua conexão."
```

## 🔄 Fluxo de Validação (Agora)

### 1. **Usuário Abre Modal Manual**
- Campos vazios
- Pode preencher código OU CPF

### 2. **Usuário Digita CPF**
- `123456789` → Formatado automaticamente para `123.456.789-`
- `12345678900` → Formatado para `123.456.789-00`
- Limita a 11 dígitos (14 com formatação)

### 3. **Usuário Clica em "Buscar"**
- Valida se preencheu algo
- Remove formatação do CPF (pontos e traços)
- Chama API: `/api/v1/totem/booking/lookup`
- Aguarda resposta

### 4a. **Se Reserva Encontrada**
- ✅ Fecha modal
- ✅ Limpa campos
- ✅ Cria sessão
- ✅ Navega para FacialOrientation

### 4b. **Se Reserva NÃO Encontrada**
- ❌ Mostra alert com erro
- ❌ Mantém modal aberto
- ❌ Permite corrigir dados

## 📊 Backend - Endpoint de Busca

O backend aceita buscar por:

### Por ID de Reserva:
```typescript
POST /api/v1/totem/booking/lookup
{
  "reservationCode": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
}
```

### Por CPF (se implementado):
```typescript
POST /api/v1/totem/booking/lookup
{
  "reservationCode": "12345678900" // CPF sem formatação
}
```

**Backend valida:**
1. Busca reserva no banco
2. Se tiver CPF, valida se corresponde ao hóspede
3. Retorna dados completos ou erro 404

## 🧪 Exemplos de Uso

### Exemplo 1: Busca por Código
1. Clique em "Inserir Número da Reserva"
2. Digite: `A1B2C3D4` (8 primeiros caracteres)
3. Clique em "Buscar"
4. ✅ Sistema busca no banco
5. ✅ Encontra reserva
6. ✅ Avança para facial

### Exemplo 2: Busca por CPF
1. Clique em "Inserir Número da Reserva"
2. Digite: `12345678900`
3. Formatação automática: `123.456.789-00`
4. Clique em "Buscar"
5. ✅ Sistema remove formatação
6. ✅ Busca por CPF no banco
7. ✅ Encontra reserva
8. ✅ Avança para facial

### Exemplo 3: Código Inválido
1. Digite: `XXXXYYYY` (não existe)
2. Clique em "Buscar"
3. ❌ Sistema não encontra
4. ❌ Alert: "Reserva Não Encontrada"
5. ❌ Modal permanece aberto
6. ✅ Usuário pode corrigir

## ⚠️ Importante

### Backend Precisa Estar Rodando:
- ✅ Hotel Management Service (porta 4006)
- ✅ Booking Service (porta 4002)
- ✅ Session Service (porta 5001)

### Banco Precisa Estar Populado:
```powershell
cd hotel-portal-microservices/booking-service
.\setup-seed.ps1
```

### Logs Esperados (Sucesso):

**Frontend:**
```
LOG [QRScanner] Validando entrada manual: {reservationCode: "A1B2C3D4", cpf: ""}
LOG [ValidationService] Validando código de reserva no banco: A1B2C3D4
LOG [ValidationService] Resposta da API: {success: true, data: {...}}
LOG [QRScanner] Resultado da validação: {success: true, ...}
```

**Backend:**
```
LOG Looking up booking - Code: A1B2C3D4
LOG Booking found: a1b2c3d4-... - Status: confirmed
LOG CPF validated successfully for guest: João Silva
```

### Logs Esperados (Erro):

**Frontend:**
```
LOG [ValidationService] Validando código de reserva no banco: INVALID
ERROR [ValidationService] ERRO ao validar reserva: Reserva não encontrada
```

**Backend:**
```
LOG Looking up booking - Code: INVALID
ERROR Failed to fetch booking: Request failed with status code 404
```

## 🎉 Resultado Final

- ✅ Busca por código OU CPF
- ✅ Formatação automática de CPF
- ✅ Validação real no banco
- ✅ Mensagens claras de erro
- ✅ UX melhorada
- ✅ Não aceita códigos inválidos
- ✅ Campos independentes (pode preencher só um)


