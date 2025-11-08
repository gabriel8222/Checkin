# 🔬 Teste Azure Face API - Guia Completo

## 📋 Visão Geral

Este guia mostra como testar a Azure Face API com rostos reais, incluindo:
1. ✅ Detectar rostos em imagens
2. ✅ Comparar dois rostos (verificar se são a mesma pessoa)
3. ✅ Registrar um rosto e depois reconhecê-lo

---

## 🚀 Preparação

### 1. Instalar Dependências
```powershell
cd CheckInExpress/totem-microservices/facial-service
npm install axios
```

### 2. Preparar Imagens de Teste

Você precisa de **fotos do seu rosto** (ou de outra pessoa) para testar:

**Requisitos das fotos:**
- ✅ Formato: JPG, PNG ou BMP
- ✅ Tamanho: Entre 1KB e 6MB
- ✅ Dimensões: Mínimo 36x36 pixels
- ✅ Rosto claramente visível
- ✅ Boa iluminação
- ✅ Rosto frontal (não de perfil)

**Crie a pasta de imagens:**
```powershell
mkdir test-images
```

**Tire ou coloque fotos na pasta:**
```
facial-service/test-images/
├── foto1.jpg  (sua primeira foto)
├── foto2.jpg  (sua segunda foto - para comparação)
└── foto3.jpg  (foto de outra pessoa - para testar rejeição)
```

💡 **Dica:** Use a câmera do celular e transfira as fotos para a pasta `test-images/`

---

## 🧪 Testes Disponíveis

### Teste 1: Detectar Rosto em uma Imagem 🔍

**O que faz:** Detecta um rosto na imagem e retorna o Face ID temporário

**Comando:**
```powershell
node test-azure-face.js detect ./test-images/foto1.jpeg
```

**Resultado esperado:**
```
✅ Rosto detectado com sucesso!
📊 Face ID: 1234abcd-5678-efgh-9012-ijklmnopqrst
📊 Atributos:
   idade: 30
   gênero: male
   emoção: { happiness: 0.95, neutral: 0.05 }
```

---

### Teste 2: Comparar Dois Rostos (Verify) 🔄

**O que faz:** Compara duas fotos e verifica se são da mesma pessoa

**Comando:**
```powershell
# Comparar duas fotos suas (deve dar MATCH)
node test-azure-face.js compare ./test-images/foto1.jpg ./test-images/foto2.jpg

# Comparar sua foto com a de outra pessoa (deve dar NÃO MATCH)
node test-azure-face.js compare ./test-images/foto1.jpg ./test-images/foto3.jpg
```

**Resultado esperado (MATCH):**
```
✅ Comparação concluída!
📊 Resultado:
   match: ✅ MATCH
   confiança: 95.32%
   threshold: 0.7
   aprovado: ✅ SIM
```

**Resultado esperado (NÃO MATCH):**
```
✅ Comparação concluída!
📊 Resultado:
   match: ❌ NÃO MATCH
   confiança: 45.12%
   threshold: 0.7
   aprovado: ❌ NÃO
```

---

### Teste 3: Registrar e Reconhecer (PersonGroup) 👤🔍

**O que faz:** 
1. Cria um "grupo de pessoas" (PersonGroup)
2. Registra uma pessoa com uma foto
3. Treina o sistema
4. Tenta reconhecer a pessoa em outra foto

**Comando:**
```powershell
node test-azure-face.js register ./test-images/foto1.jpg ./test-images/foto2.jpg "Seu Nome"
```

**Fluxo do teste:**
```
1. 👥 Criando Person Group: checkinexpress-guests
2. 👤 Criando pessoa: Seu Nome
3. 📸 Adicionando foto de rosto
4. 🎓 Iniciando treinamento
5. ⏳ Aguardando conclusão do treinamento...
6. 🔍 Detectando rosto na nova imagem
7. 🔍 Identificando rosto no PersonGroup
8. ✅ SUCESSO! Rosto reconhecido com confiança de 96.78%
```

**Resultado esperado:**
```
✅ SUCESSO! Rosto reconhecido com confiança de 96.78%
📊 Person ID: abcd1234-5678-90ef-ghij-klmnopqrstuv
📊 Persisted Face ID: wxyz9876-5432-10ab-cdef-ghijklmnopqr
```

---

## 📊 Como Funciona o PersonGroup

```
┌─────────────────────────────────────────────────────┐
│         PersonGroup: checkinexpress-guests          │
├─────────────────────────────────────────────────────┤
│                                                     │
│  Person 1: João Silva                              │
│  ├─ Person ID: abc-123                             │
│  └─ Faces:                                         │
│     ├─ Face 1 (Persisted Face ID: xyz-456)         │
│     └─ Face 2 (Persisted Face ID: def-789)         │
│                                                     │
│  Person 2: Maria Costa                             │
│  ├─ Person ID: ghi-321                             │
│  └─ Faces:                                         │
│     └─ Face 1 (Persisted Face ID: jkl-654)         │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

## 🎯 Fluxo Completo de Teste Real

### Passo 1: Tire suas fotos
```
1. Tire uma selfie (foto1.jpg)
2. Tire outra selfie diferente (foto2.jpg)
3. (Opcional) Pegue foto de outra pessoa (foto3.jpg)
```

### Passo 2: Coloque na pasta
```powershell
# Copie as fotos para a pasta test-images
Copy-Item C:\Users\...\foto1.jpg .\test-images\
Copy-Item C:\Users\...\foto2.jpg .\test-images\
```

### Passo 3: Teste Detecção
```powershell
node test-azure-face.js detect ./test-images/foto1.jpg
```

### Passo 4: Teste Comparação (mesma pessoa)
```powershell
node test-azure-face.js compare ./test-images/foto1.jpg ./test-images/foto2.jpg
```

### Passo 5: Teste Registro e Reconhecimento
```powershell
node test-azure-face.js register ./test-images/foto1.jpg ./test-images/foto2.jpg "Seu Nome"
```

### Passo 6: Copie os IDs gerados
```
Após o teste 3, você receberá:
✅ Person ID: [copie este valor]
✅ Persisted Face ID: [copie este valor]

Esses IDs podem ser usados no banco de dados para testes!
```

---

## 🔧 Integração com o Sistema

### Atualizar o Seed com Face IDs Reais

Depois de executar o teste 3, você terá um `Persisted Face ID` real. Use-o no seed:

```typescript
// Em backend/prisma/seed.ts
await prisma.userIdentity.upsert({
  where: { id: '850e8400-e29b-41d4-a716-446655440001' },
  update: {},
  create: {
    userId: userJoao.id,
    documentType: 'CPF',
    documentNumber: '123.456.789-00',
    faceTemplate: 'SEU_PERSISTED_FACE_ID_AQUI', // ← Cole aqui!
    faceVerified: true,
    faceConfidence: 0.98,
    validationStatus: 'verified',
  },
});
```

### Testar no Totem com Face Real

1. Execute o seed com o Face ID real
2. Inicie o totem
3. Valide o QR Code
4. Na etapa de reconhecimento facial, use a mesma foto que você registrou
5. O sistema deve reconhecer com alta confiança!

---

## 📝 Troubleshooting

### Erro: "Nenhum rosto detectado"
**Soluções:**
- ✅ Certifique-se de que o rosto está claramente visível
- ✅ Use boa iluminação
- ✅ Evite óculos escuros ou máscaras
- ✅ Rosto deve estar frontal, não de perfil

### Erro: "Face is too small"
**Soluções:**
- ✅ Use uma foto onde o rosto ocupe mais espaço
- ✅ Recorte a foto para focar no rosto
- ✅ Tire a foto mais de perto

### Erro: "Invalid image"
**Soluções:**
- ✅ Use formato JPG, PNG ou BMP
- ✅ Tamanho entre 1KB e 6MB
- ✅ Dimensões mínimas: 36x36 pixels

### Confiança baixa (< 70%)
**Soluções:**
- ✅ Use fotos com condições similares (iluminação, ângulo)
- ✅ Registre múltiplas fotos da mesma pessoa
- ✅ Certifique-se de que a pessoa está olhando para a câmera

---

## 🎓 Entendendo os Resultados

### Face ID (Temporário)
- Válido por 24 horas
- Gerado a cada detecção
- Usado para comparações imediatas (Verify)

### Person ID (Permanente)
- Identifica uma pessoa específica no PersonGroup
- Permanece enquanto o PersonGroup existir
- Pode ter múltiplas fotos associadas

### Persisted Face ID (Permanente)
- Identifica uma foto específica de uma pessoa
- Armazenado permanentemente no PersonGroup
- Usado para reconhecimento (Identify)

### Confidence (Confiança)
- **>= 0.90** (90%): Match muito forte ✅
- **0.70 - 0.89** (70-89%): Match aceitável ✅
- **< 0.70** (< 70%): Match fraco ❌

---

## 📊 Comandos Úteis

### Ver todos os Person Groups
```powershell
# Adicione este código ao script se necessário
curl -X GET "https://checkinexpress.cognitiveservices.azure.com/face/v1.0/persongroups" `
  -H "Ocp-Apim-Subscription-Key: <sua_chave_azure>"
```

### Deletar um PersonGroup (Resetar)
```powershell
curl -X DELETE "https://checkinexpress.cognitiveservices.azure.com/face/v1.0/persongroups/checkinexpress-guests" `
  -H "Ocp-Apim-Subscription-Key: <sua_chave_azure>"
```

---

## ✅ Checklist de Teste

- [ ] Instalar axios no facial-service
- [ ] Criar pasta `test-images/`
- [ ] Tirar/adicionar fotos de teste
- [ ] Executar teste 1 (Detect)
- [ ] Executar teste 2 (Compare) - mesma pessoa
- [ ] Executar teste 2 (Compare) - pessoas diferentes
- [ ] Executar teste 3 (Register e Identify)
- [ ] Copiar os IDs gerados
- [ ] Atualizar o seed com Face IDs reais (opcional)
- [ ] Testar no totem com reconhecimento real (opcional)

---

## 🎯 Próximos Passos

Após testar com sucesso:

1. ✅ Use os `Persisted Face IDs` reais no banco de dados
2. ✅ Integre o fluxo completo no Facial Service
3. ✅ Teste o reconhecimento facial no totem
4. ✅ Ajuste o threshold de confiança se necessário

---

**💡 Dica:** Comece com o Teste 1 (Detect) para validar suas fotos, depois parta para os testes mais complexos!

**🎉 Objetivo:** Entender como a Azure Face API funciona e obter Face IDs reais para testes no totem!

