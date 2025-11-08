# 🔧 Configuração Azure Face API - CheckIn Express

## 📋 **Configuração Necessária**

### 1. **Arquivo .env.local**

Crie o arquivo `.env.local` na pasta `frontend/` com o seguinte conteúdo:

```env
# ===========================================
# CHECKIN EXPRESS - FRONTEND CONFIGURATION
# ===========================================

# API Configuration
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api/v1

# ===========================================
# AZURE FACE API CONFIGURATION
# ===========================================
# Obtenha essas informações no portal Azure:
# 1. Acesse: https://portal.azure.com
# 2. Crie um recurso "Face API" ou "Computer Vision"
# 3. Copie o Endpoint e a Chave de API

# Endpoint da Azure Face API (substitua pela sua URL)
NEXT_PUBLIC_AZURE_FACE_ENDPOINT=https://your-face-api.cognitiveservices.azure.com

# Chave da Azure Face API (substitua pela sua chave)
NEXT_PUBLIC_AZURE_FACE_KEY=your-azure-face-api-key-here

# ===========================================
# CARD PRINTER CONFIGURATION
# ===========================================
# URL do serviço de impressão de cartões
NEXT_PUBLIC_CARD_PRINTER_ENDPOINT=http://localhost:8080

# ===========================================
# WEBSOCKET CONFIGURATION
# ===========================================
NEXT_PUBLIC_WEBSOCKET_URL=ws://localhost:3000

# ===========================================
# APP CONFIGURATION
# ===========================================
NEXT_PUBLIC_APP_NAME=CheckIn Express
NEXT_PUBLIC_APP_VERSION=1.0.0

# ===========================================
# DEVELOPMENT SETTINGS
# ===========================================
NODE_ENV=development
```

## 🚀 **Como Obter Credenciais Azure**

### **Passo 1: Acessar Portal Azure**
1. Acesse: https://portal.azure.com
2. Faça login com sua conta Microsoft

### **Passo 2: Criar Recurso Face API**
1. Clique em "Criar um recurso"
2. Pesquise por "Face API" ou "Computer Vision"
3. Clique em "Face API"
4. Clique em "Criar"

### **Passo 3: Configurar o Recurso**
```
Assinatura: Sua assinatura
Grupo de recursos: Criar novo (ex: checkin-express-rg)
Região: East US (ou mais próxima do Brasil)
Nome: checkin-express-face-api
Tipo de preço: F0 (Gratuito) - 30.000 transações/mês
```

### **Passo 4: Obter Credenciais**
1. Após criar, acesse o recurso
2. No menu lateral, clique em "Chaves e endpoint"
3. Copie:
   - **Endpoint**: `https://checkin-express-face-api.cognitiveservices.azure.com/`
   - **Chave 1**: `abc123def456ghi789...`

### **Passo 5: Configurar no Projeto**
1. Crie o arquivo `.env.local` na pasta `frontend/`
2. Substitua os valores:
   ```env
   NEXT_PUBLIC_AZURE_FACE_ENDPOINT=https://checkin-express-face-api.cognitiveservices.azure.com/
   NEXT_PUBLIC_AZURE_FACE_KEY=abc123def456ghi789...
   ```

## 📦 **Instalação de Dependências**

Execute os comandos abaixo na pasta `frontend/`:

```bash
# Instalar bibliotecas Azure
npm install @azure/cognitiveservices-face @azure/ms-rest-js

# Instalar bibliotecas para QR Code
npm install jsqr qrcode

# Instalar bibliotecas para manipulação de imagem
npm install canvas

# Instalar tipos TypeScript
npm install --save-dev @types/qrcode
```

## 🧪 **Teste de Configuração**

### **Teste 1: Verificar Credenciais**
```bash
# No terminal da pasta frontend/
npm run dev

# Acesse: http://localhost:3001/manual-checkin
# Tente fazer um check-in e veja se a Azure Face API responde
```

### **Teste 2: Teste Manual Azure**
```bash
# Teste direto com curl (substitua as credenciais)
curl -X POST "https://your-face-api.cognitiveservices.azure.com/face/v1.0/detect" \
  -H "Ocp-Apim-Subscription-Key: your-key-here" \
  -H "Content-Type: application/octet-stream" \
  --data-binary "@/path/to/test-image.jpg"
```

## 🔒 **Configurações de Segurança**

### **Limites de Rate**
- **F0 (Gratuito)**: 20 transações/minuto
- **S0 (Pago)**: 10 transações/segundo

### **Regiões Recomendadas**
- **East US**: Melhor latência para Brasil
- **West Europe**: Alternativa europeia
- **Southeast Asia**: Para testes

## 🐛 **Solução de Problemas**

### **Erro 401 - Unauthorized**
```bash
# Verifique se a chave está correta
echo $NEXT_PUBLIC_AZURE_FACE_KEY
```

### **Erro 429 - Too Many Requests**
```bash
# Aguarde 1 minuto ou atualize para plano pago
```

### **Erro 400 - Bad Request**
```bash
# Verifique se o endpoint está correto
echo $NEXT_PUBLIC_AZURE_FACE_ENDPOINT
```

### **CORS Errors**
```bash
# Azure Face API não tem problemas de CORS
# Verifique se está usando HTTPS em produção
```

## 📊 **Monitoramento**

### **Azure Portal**
1. Acesse seu recurso Face API
2. Clique em "Métricas"
3. Monitore:
   - Transações totais
   - Transações com falha
   - Latência

### **Logs do Frontend**
```bash
# Verifique os logs no console do navegador
# Abra DevTools > Console durante o teste
```

## 💰 **Custos Estimados**

### **Plano F0 (Gratuito)**
- ✅ 30.000 transações/mês
- ✅ Sem custo
- ⚠️ Limite de 20 transações/minuto

### **Plano S0 (Pago)**
- ✅ 10 transações/segundo
- 💰 ~$1,00 por 1.000 transações
- ✅ Sem limite mensal

## 🎯 **Próximos Passos**

1. ✅ Configurar credenciais Azure
2. ✅ Instalar dependências
3. ✅ Testar reconhecimento facial
4. ✅ Configurar impressão de cartões
5. ✅ Testar fluxo completo

---

**🚀 Após configurar, teste o módulo completo em `/manual-checkin`**






