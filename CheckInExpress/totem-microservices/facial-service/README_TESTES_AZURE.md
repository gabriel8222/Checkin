# 🔬 Testes Azure Face API - Guia Rápido

## 🚀 Quick Start

### 1. Preparar Ambiente
```powershell
cd CheckInExpress/totem-microservices/facial-service
npm install axios
mkdir test-images
```

### 2. Adicionar Fotos
Coloque suas fotos na pasta `test-images/`:
- ✅ **foto1.jpg** - Sua primeira foto
- ✅ **foto2.jpg** - Sua segunda foto (mesmo rosto)
- ✅ **foto3.jpg** - Foto de outra pessoa (opcional)

### 3. Executar Testes
```powershell
# Opção 1: Menu interativo (RECOMENDADO)
.\test-azure.ps1

# Opção 2: Comandos diretos
node test-azure-face.js detect ./test-images/foto1.jpg
node test-azure-face.js compare ./test-images/foto1.jpg ./test-images/foto2.jpg
node test-azure-face.js register ./test-images/foto1.jpg ./test-images/foto2.jpg "Seu Nome"
```

---

## 🎯 O que cada teste faz?

### 🔍 Teste 1: Detectar
Detecta um rosto e retorna Face ID temporário (válido 24h)

### 🔄 Teste 2: Comparar  
Compara dois rostos e retorna se são a mesma pessoa (confiança %)

### 👤 Teste 3: Registrar e Reconhecer
1. Registra um rosto permanentemente
2. Treina o sistema
3. Reconhece o rosto em outra foto
4. **Retorna Person ID e Face ID permanentes** ← Use estes no banco de dados!

---

## 📊 Resultado do Teste 3 (Mais Importante)

Após executar o Teste 3, você receberá:

```
✅ SUCESSO! Rosto reconhecido com confiança de 96.78%
📊 Person ID: abcd1234-5678-90ef-ghij-klmnopqrstuv
📊 Persisted Face ID: wxyz9876-5432-10ab-cdef-ghijklmnopqr
```

**🎯 Use o `Persisted Face ID` no banco de dados:**

```typescript
// Em backend/prisma/seed.ts
faceTemplate: 'wxyz9876-5432-10ab-cdef-ghijklmnopqr', // ← Cole aqui!
```

---

## 📝 Requisitos das Fotos

- ✅ Formato: JPG, PNG ou BMP
- ✅ Tamanho: 1KB a 6MB
- ✅ Rosto claramente visível
- ✅ Boa iluminação
- ✅ Frontal (não perfil)
- ✅ Sem óculos escuros ou máscaras

---

## 🔧 Troubleshooting

### "Nenhum rosto detectado"
- Use boa iluminação
- Rosto deve ocupar boa parte da imagem
- Evite perfil, use frontal

### "Confiança baixa (< 70%)"
- Use fotos com condições similares
- Mesma iluminação
- Mesma posição do rosto

---

## 📚 Documentação Completa

Para detalhes completos, consulte: **`TESTE_AZURE_FACE.md`**

---

## ✅ Checklist Rápido

- [ ] Instalar axios
- [ ] Criar pasta test-images
- [ ] Adicionar 2+ fotos
- [ ] Executar `.\test-azure.ps1`
- [ ] Escolher "Opção 3" (Registrar e Reconhecer)
- [ ] Copiar o Persisted Face ID gerado
- [ ] (Opcional) Atualizar seed.ts com o Face ID real

---

**🎯 Objetivo:** Obter Face IDs reais da Azure para usar nos testes do totem!

**💡 Dica:** Use o script PowerShell `.\test-azure.ps1` para facilitar!


