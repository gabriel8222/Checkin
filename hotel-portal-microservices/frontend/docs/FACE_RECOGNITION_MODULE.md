# 🎭 Módulo de Reconhecimento Facial - CheckIn Express

## 📋 **Visão Geral**

O módulo de reconhecimento facial integra Azure Face API para verificação de identidade durante o check-in/check-out manual. Ele oferece detecção de faces em tempo real, verificação de identidade e captura de imagens da webcam.

## 🏗️ **Arquitetura**

```
Frontend (React/Next.js)
    ↓
Face Recognition Service
    ↓
Azure Face API
    ↓
Webcam/Camera
```

## 📦 **Dependências Instaladas**

```json
{
  "@azure/cognitiveservices-face": "^8.2.0",
  "@azure/ms-rest-js": "^2.6.0",
  "jsqr": "^1.4.0",
  "qrcode": "^1.5.3",
  "@types/qrcode": "^1.5.5"
}
```

## 🔧 **Configuração**

### **1. Arquivo .env.local**

```env
# Azure Face API
NEXT_PUBLIC_AZURE_FACE_ENDPOINT=https://your-face-api.cognitiveservices.azure.com/
NEXT_PUBLIC_AZURE_FACE_KEY=your-azure-face-api-key-here

# Outras configurações
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api/v1
NEXT_PUBLIC_CARD_PRINTER_ENDPOINT=http://localhost:8080
```

### **2. Obter Credenciais Azure**

1. **Acesse o Portal Azure**: https://portal.azure.com
2. **Crie um recurso Face API**:
   - Nome: `checkin-express-face-api`
   - Região: `East US` (melhor latência para Brasil)
   - Tipo de preço: `F0` (Gratuito) ou `S0` (Pago)
3. **Copie as credenciais**:
   - Endpoint: `https://checkin-express-face-api.cognitiveservices.azure.com/`
   - Chave 1: `abc123def456...`

## 🎯 **Funcionalidades**

### **1. Detecção de Faces**
- ✅ Detecta múltiplas faces em uma imagem
- ✅ Retorna coordenadas e atributos das faces
- ✅ Suporte a diferentes modelos de detecção

### **2. Verificação de Identidade**
- ✅ Compara duas faces usando Azure Face API
- ✅ Retorna confiança da verificação (0-1)
- ✅ Threshold configurável (padrão: 0.7)

### **3. Captura de Webcam**
- ✅ Acesso à câmera do usuário
- ✅ Captura de imagem em tempo real
- ✅ Suporte a diferentes resoluções

### **4. Fallback e Mock**
- ✅ Modo mock quando Azure não está disponível
- ✅ Fallback para fetch direto se cliente Azure falhar
- ✅ Logs detalhados para debugging

## 🔌 **Integração**

### **1. FaceRecognitionService**

```typescript
import { faceRecognitionService } from '@/services/faceRecognitionService';

// Detectar faces
const faces = await faceRecognitionService.detectFaces(imageBlob);

// Verificar identidade
const result = await faceRecognitionService.verifyFaces(faceId1, faceId2);

// Capturar da webcam
const image = await faceRecognitionService.captureFromWebcam();
```

### **2. Componente FaceRecognition**

```typescript
<FaceRecognition
  expectedFaceId="face-id-from-booking"
  onVerified={(isVerified, confidence) => {
    if (isVerified) {
      console.log(`Verificação bem-sucedida: ${confidence * 100}%`);
    }
  }}
  onRetry={() => setCurrentStep('face_recognition')}
  loading={false}
/>
```

## 🧪 **Testes**

### **1. Teste Manual**

```bash
# No terminal da pasta frontend/
node test-face-api.js
```

### **2. Teste no Navegador**

1. Acesse: http://localhost:3001/manual-checkin
2. Clique em "Check-in" ou "Check-out"
3. Escaneie um QR Code
4. Posicione o rosto na câmera
5. Verifique se a verificação funciona

### **3. Teste com Mock**

Se não tiver credenciais Azure, o sistema usará dados mock:
- Detecção: Simula 1 face detectada
- Verificação: Simula 95% de confiança
- Logs: Mostra "Mocking" no console

## 📊 **Monitoramento**

### **1. Logs do Console**

```javascript
// Detecção de faces
console.log('Detecting faces:', imageBlob);
console.log('Faces detected:', faces);

// Verificação
console.log('Verifying faces:', faceId1, faceId2);
console.log('Verification result:', result);

// Erros
console.error('Azure Face API error:', error);
```

### **2. Azure Portal**

1. Acesse seu recurso Face API no Azure
2. Clique em "Métricas"
3. Monitore:
   - Transações totais
   - Transações com falha
   - Latência

## 🚨 **Tratamento de Erros**

### **1. Erros Comuns**

| Erro | Causa | Solução |
|------|-------|---------|
| 401 Unauthorized | Chave inválida | Verificar chave no .env.local |
| 404 Not Found | Endpoint inválido | Verificar endpoint no .env.local |
| 429 Too Many Requests | Rate limit | Aguardar ou atualizar plano |
| Camera not available | Permissões | Permitir acesso à câmera |

### **2. Fallbacks**

```typescript
// Se Azure não estiver disponível
if (!this.validateConfig()) {
  return this.mockVerification();
}

// Se cliente Azure falhar
try {
  return await this.faceClient.face.verifyFaceToFace(faceId1, faceId2);
} catch (error) {
  return await this.verifyFacesWithFetch(faceId1, faceId2);
}
```

## 💰 **Custos**

### **Plano F0 (Gratuito)**
- ✅ 30.000 transações/mês
- ✅ Sem custo
- ⚠️ Limite de 20 transações/minuto

### **Plano S0 (Pago)**
- ✅ 10 transações/segundo
- 💰 ~$1,00 por 1.000 transações
- ✅ Sem limite mensal

## 🔒 **Segurança**

### **1. Dados Sensíveis**
- ✅ Chaves Azure em variáveis de ambiente
- ✅ Não armazenamento de imagens
- ✅ Face IDs temporários

### **2. Permissões**
- ✅ Acesso à câmera apenas quando necessário
- ✅ Verificação de permissões do navegador
- ✅ Fallback gracioso se permissão negada

## 🚀 **Produção**

### **1. Configurações**

```env
# Produção
NEXT_PUBLIC_AZURE_FACE_ENDPOINT=https://prod-face-api.cognitiveservices.azure.com/
NEXT_PUBLIC_AZURE_FACE_KEY=production-key-here
NODE_ENV=production
```

### **2. Otimizações**

- ✅ Cache de resultados de verificação
- ✅ Compressão de imagens antes do envio
- ✅ Retry automático em caso de falha
- ✅ Timeout configurável

## 📚 **Referências**

- [Azure Face API Documentation](https://docs.microsoft.com/en-us/azure/cognitive-services/face/)
- [jsQR Library](https://github.com/cozmo/jsQR)
- [QRCode Library](https://github.com/soldair/node-qrcode)
- [WebRTC getUserMedia](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)

---

**🎉 O módulo de reconhecimento facial está pronto para uso!**






