# ⚡ Referência Rápida - Azure Face API

## 🎯 **Início Rápido (3 Passos)**

### **1️⃣ Criar .env.local**
```bash
cd hotel-portal-microservices/frontend
```

Crie arquivo `.env.local`:
```env
NEXT_PUBLIC_AZURE_FACE_ENDPOINT=https://your-api.cognitiveservices.azure.com/
NEXT_PUBLIC_AZURE_FACE_KEY=your-key-here
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api/v1
```

### **2️⃣ Testar**
```bash
node test-face-api.js
```

### **3️⃣ Usar**
```bash
cd ..
.\start-all-services.ps1
# Acesse: http://localhost:3001/manual-checkin
```

---

## 📍 **Localização dos Arquivos**

Tudo está em `hotel-portal-microservices/`:

```
frontend/
├── src/
│   ├── services/
│   │   ├── faceRecognitionService.ts  ← Azure Face API
│   │   ├── qrCodeService.ts           ← QR Code
│   │   └── bookingService.ts          ← Reservas
│   ├── components/checkin/
│   │   ├── FaceRecognition.tsx        ← Reconhecimento
│   │   └── QRCodeScanner.tsx          ← Scanner
│   └── app/manual-checkin/
│       └── page.tsx                   ← Página principal
├── docs/
│   ├── AZURE_SETUP.md                 ← Guia completo
│   └── FACE_RECOGNITION_MODULE.md     ← Documentação técnica
└── .env.local                         ← Configuração (CRIAR)
```

---

## 🔑 **Credenciais Azure**

### **Obter:**
1. https://portal.azure.com
2. Criar recurso "Face API"
3. Copiar endpoint e chave

### **Configurar:**
Edite `frontend/.env.local`:
```env
NEXT_PUBLIC_AZURE_FACE_ENDPOINT=https://sua-api.cognitiveservices.azure.com/
NEXT_PUBLIC_AZURE_FACE_KEY=sua-chave-aqui
```

---

## 🧪 **Comandos Úteis**

```bash
# Testar Azure
cd frontend
node test-face-api.js

# Setup automático (Windows)
.\setup-face-recognition.ps1

# Setup automático (Linux/Mac)
./setup-face-recognition.sh

# Instalar dependências manualmente
npm install @azure/cognitiveservices-face @azure/ms-rest-js jsqr qrcode --legacy-peer-deps

# Iniciar sistema completo
cd ..
.\start-all-services.ps1

# Apenas frontend
cd frontend
npm run dev
```

---

## 🎨 **Uso no Código**

### **Detectar Faces:**
```typescript
import { faceRecognitionService } from '@/services/faceRecognitionService';

const faces = await faceRecognitionService.detectFaces(imageBlob);
console.log('Faces detectadas:', faces.length);
```

### **Verificar Identidade:**
```typescript
const result = await faceRecognitionService.verifyFaces(faceId1, faceId2);
if (result.isIdentical && result.confidence > 0.7) {
  console.log('Verificação bem-sucedida!', result.confidence);
}
```

### **Capturar Webcam:**
```typescript
const image = await faceRecognitionService.captureFromWebcam();
```

### **Usar Componente:**
```tsx
<FaceRecognition
  expectedFaceId="face-id-from-booking"
  onVerified={(isVerified, confidence) => {
    if (isVerified) {
      console.log(`Sucesso: ${confidence * 100}%`);
    }
  }}
  onRetry={() => console.log('Tentando novamente')}
/>
```

---

## 🔧 **Troubleshooting**

| Problema | Solução |
|----------|---------|
| Erro 401 | Verificar chave no `.env.local` |
| Erro 404 | Verificar endpoint no `.env.local` |
| Erro 429 | Aguardar 1 min (limite de taxa) |
| Câmera não funciona | Permitir acesso nas configurações |
| Mock ativo | Configurar credenciais Azure |

---

## 💰 **Custos**

- **F0 (Grátis)**: 30.000/mês, 20/min
- **S0 (Pago)**: $1/1.000 transações

---

## 📚 **Documentação Completa**

- `README_AZURE_FACIAL.md` - Guia completo
- `AZURE_SETUP.md` - Setup detalhado
- `MANUAL_CHECKIN_COMPLETE.md` - Sistema completo
- `DOCUMENTATION_INDEX.md` - Índice geral

---

## ✅ **Checklist**

- [ ] `.env.local` criado
- [ ] Credenciais Azure configuradas
- [ ] `node test-face-api.js` executado
- [ ] Serviços rodando
- [ ] http://localhost:3001/manual-checkin acessível

---

**🚀 Pronto para usar!**






