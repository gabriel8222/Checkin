# 🔧 Correções Aplicadas ao Seed

## ❌ Erros Corrigidos

### 1. Erro de TypeScript
**Erro:** `Property 'fnrh' does not exist... Did you mean 'fNRH'?`

**Correção:** 
```typescript
// Antes
await prisma.fnrh.deleteMany();

// Depois
await prisma.fNRH.deleteMany();
```

O Prisma gera o nome da model com a capitalização correta: `fNRH` (não `fnrh`).

### 2. Erro de Shadow Database
**Erro:** `P3014 - Prisma Migrate could not create the shadow database`

**Causa:** O usuário `postgres` não tem permissão para criar bancos de dados (necessário para shadow database).

**Correção:** Usar `prisma db push` em vez de `prisma migrate dev`

```powershell
# Antes
npm run prisma:migrate

# Depois
npx prisma db push --accept-data-loss
```

O `db push` aplica o schema diretamente sem precisar de shadow database.

## ✅ Foto Facial Vinculada

**Todas as 5 reservas agora têm dados faciais vinculados:**

```typescript
const facialEmbedding = {
  captured: true,
  confidence: 0.95,
  timestamp: new Date().toISOString(),
  provider: 'insightface',
  modelVersion: 'buffalo_l',
  note: 'Foto vinculada durante seed para testes',
};
```

### Reservas com Check-in Pendente (3):
- ✅ João Silva - SP
- ✅ Maria Santos - RJ
- ✅ Carlos Oliveira - BSB

**Campo:** `facialRecognitionData` (JSON com metadata)

### Reservas Já Checked-in (2):
- ✅ Ana Costa - SP
- ✅ Pedro Almeida - RJ

**Campos:**
- `facialRecognitionId` - ID único da validação
- `facialRecognitionAt` - Data/hora da validação
- `facialRecognitionData` - JSON com metadata

## 🧪 Como Funciona no Totem

### Check-in:
1. Usuário escaneia QR Code
2. Sistema valida reserva
3. **Validação facial:**
   - Captura foto do usuário
   - Compara com `facialRecognitionData` da reserva
   - Em modo de teste: **sempre retorna match**
4. Registra check-in com:
   - `facialRecognitionId`
   - `facialRecognitionAt`
   - Atualiza `status` para `checked-in`

### Check-out:
1. Usuário escaneia QR Code
2. Sistema valida reserva (deve estar `checked-in`)
3. **Validação facial:**
   - Captura foto do usuário
   - Compara com `facialRecognitionData` existente
   - Em modo de teste: **sempre retorna match**
4. Busca consumos pendentes
5. Processa pagamento
6. Atualiza `status` para `checked-out`

## 📋 Estrutura dos Dados Faciais

### No Banco (JSON):
```json
{
  "captured": true,
  "confidence": 0.95,
  "timestamp": "2025-11-03T20:00:00.000Z",
  "provider": "insightface",
  "modelVersion": "buffalo_l",
  "note": "Foto vinculada durante seed para testes"
}
```

### Em Produção (seria):
```json
{
  "embedding": [0.123, -0.456, 0.789, ...], // 512 dimensões
  "confidence": 0.95,
  "timestamp": "2025-11-03T20:00:00.000Z",
  "provider": "insightface",
  "modelVersion": "buffalo_l",
  "imageHash": "sha256:abc123...",
  "metadata": {
    "quality": "high",
    "lighting": "good",
    "angle": "frontal"
  }
}
```

## 🚀 Executar o Seed Corrigido

```powershell
cd hotel-portal-microservices/booking-service
.\setup-seed.ps1
```

**O script agora:**
1. ✅ Gera Prisma Client
2. ✅ Aplica schema com `db push` (sem shadow database)
3. ✅ Executa seed com foto facial vinculada
4. ✅ Exibe IDs das reservas

## 🎯 Resultado

- ✅ Sem erros de TypeScript
- ✅ Sem erros de shadow database
- ✅ Todas as reservas com foto facial
- ✅ Pronto para testar validação facial no totem

## 📝 Notas Importantes

### Modo de Teste
- A validação facial **sempre retorna match** (sucesso)
- Isso permite testar o fluxo completo sem depender do modelo real
- Os dados faciais são metadata simulada, não embeddings reais

### Para Produção
- Integrar com o serviço Python de facial validation
- Capturar embeddings reais das fotos
- Calcular similaridade real (threshold 0.40)
- Armazenar embeddings seguros e criptografados
- Implementar retry e fallback

### Segurança (LGPD)
- Não armazenar imagens raw
- Armazenar apenas embeddings vetoriais
- Criptografar dados sensíveis
- Log de acessos e validações
- Consentimento explícito do hóspede
- Permitir exclusão dos dados

## ✅ Verificação

Para verificar se os dados foram criados:

```powershell
cd hotel-portal-microservices/booking-service
npm run prisma:studio
```

Abra a tabela `bookings` e verifique:
- Campo `facialRecognitionData` preenchido
- Campo `facialRecognitionId` nas reservas checked-in
- Campo `facialRecognitionAt` nas reservas checked-in


