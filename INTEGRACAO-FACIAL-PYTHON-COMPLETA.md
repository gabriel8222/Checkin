# 🔐 Integração Completa do Reconhecimento Facial (Python)

## 🎯 Visão Geral

O reconhecimento facial REAL usa um **serviço Python com InsightFace** que compara duas fotos:
1. **Foto de referência** (do cadastro no banco de dados)
2. **Foto capturada** (do totem em tempo real)

## 📐 Arquitetura

```
Totem Frontend (React Native)
    ↓ captura foto
    ↓ envia FormData
Session Service (NestJS - Porta 5001)
    ↓ busca foto de referência no Booking Service
    ↓ envia ambas as fotos
Facial Validation Service (Python FastAPI - Porta 8000)
    ↓ processa com InsightFace
    ↓ retorna match/no_match + similarity
Session Service
    ↓ retorna resultado
Totem Frontend
```

## ✅ Correções Aplicadas

### 1. Câmera com Delay de 2 Segundos
**Arquivo:** `totem-frontend/src/screens/FacialCaptureScreen.tsx`

```typescript
// Delay aumentado de 800ms para 2000ms
const timer = setTimeout(() => {
  console.log('[FacialCapture] Ativando câmera facial após delay de 2 segundos');
  setIsCameraActive(true);
}, 2000); // 2 segundos para garantir liberação completa da câmera QR
```

**Por quê?** A câmera QR precisa ser completamente liberada antes da câmera facial iniciar.

### 2. Desmontagem Completa da Câmera QR
**Arquivo:** `totem-frontend/src/screens/QRScannerScreen.tsx`

```typescript
return () => {
  console.log('[QRScanner] Tela perdeu foco - DESMONTANDO câmera QR completamente');
  setIsCameraActive(false);
  setScanned(false);
  cameraRef.current = null; // Limpar referência
  console.log('[QRScanner] Referência da câmera QR limpa e estado resetado');
};
```

### 3. Validação Facial REAL (Frontend)
**Arquivo:** `totem-frontend/src/screens/FacialCaptureScreen.tsx`

Implementado lógica que:
- ✅ Captura foto com `takePictureAsync()`
- ✅ Obtém dados da sessão (reservationId, guestId)
- ✅ Envia para `validationService.validateFacialRecognition()`
- ✅ Processa resposta (match/no_match)
- ✅ Exibe alertas apropriados
- ✅ Avança somente se `match === true`

## 🔌 Endpoints Necessários

### No Session Service (NestJS)

**POST `/api/v1/totem/facial/validate`**

**Request:**
```typescript
FormData {
  image2: File // Foto capturada no totem
  reservationId: string
  guestId: string
  timestamp: string
}
```

**Fluxo:**
1. Receber foto capturada
2. Buscar reserva no Booking Service por `reservationId`
3. Extrair `facialRecognitionData.photoUrl` ou `facialRecognitionData.photoBase64`
4. Preparar FormData com:
   - `image1`: Foto de referência do banco
   - `image2`: Foto capturada
5. Enviar para Python Service: `POST http://localhost:8000/validate_face`
6. Receber resposta do Python
7. Retornar ao frontend:

**Response (match):**
```json
{
  "success": true,
  "match": true,
  "confidence": 0.92,
  "message": "Faces correspond with high confidence",
  "similarity": 0.92,
  "threshold": 0.65,
  "processing_time_ms": 156.3
}
```

**Response (no_match):**
```json
{
  "success": true,
  "match": false,
  "confidence": 0.42,
  "message": "Faces do not match",
  "similarity": 0.42,
  "threshold": 0.65,
  "processing_time_ms": 143.7
}
```

## 🐍 Serviço Python (Já Implementado)

**Localização:** `facial-validation-service/`

**Porta:** `8000`

**Endpoint:** `POST /validate_face`

**Request:**
```bash
curl -X POST "http://localhost:8000/validate_face" \
  -F "image1=@reference_photo.jpg" \
  -F "image2=@captured_photo.jpg"
```

**Response:**
```json
{
  "status": "match",  // ou "no_match" ou "error"
  "similarity": 0.92,
  "message": "Faces match with high confidence",
  "threshold": 0.65,
  "processing_time_ms": 156.3,
  "timestamp": "2025-11-03T20:50:00.000Z"
}
```

## 🗄️ Estrutura de Dados no Banco

### Booking (Prisma Schema)

```prisma
model Booking {
  // ...outros campos...
  
  // Dados de reconhecimento facial
  facialRecognitionData  Json?      // Armazena foto em base64 ou URL
  facialRecognitionAt    DateTime?
  facialRecognitionId    String?
}
```

### Formato de facialRecognitionData

```json
{
  "provider": "insightface",
  "timestamp": "2025-11-03T20:49:00.199Z",
  "captured": true,
  "confidence": 0.95,
  "modelVersion": "buffalo_l",
  "note": "Foto vinculada durante seed para testes",
  "photoBase64": "data:image/jpeg;base64,/9j/4AAQSkZJRgABA...", // OU
  "photoUrl": "https://s3.amazonaws.com/photos/guest123.jpg"
}
```

## 🛠️ Implementação no Session Service

### Arquivo: `session-service/src/presentation/controllers/totem.controller.ts`

```typescript
@Post('facial/validate')
@UseInterceptors(FileInterceptor('image2'))
async validateFacial(
  @UploadedFile() capturedPhoto: Express.Multer.File,
  @Body('reservationId') reservationId: string,
  @Body('guestId') guestId: string,
) {
  try {
    this.logger.log(`🔍 Validando facial para reserva: ${reservationId}`);
    
    // 1. Buscar reserva no Booking Service
    const booking = await this.webIntegration.getBookingById(reservationId);
    
    if (!booking.facialRecognitionData) {
      throw new HttpException(
        'Foto de referência não encontrada para esta reserva',
        HttpStatus.NOT_FOUND
      );
    }
    
    // 2. Extrair foto de referência
    const referencePhotoData = booking.facialRecognitionData;
    let referencePhotoBuffer: Buffer;
    
    if (referencePhotoData.photoBase64) {
      // Converter base64 para buffer
      const base64Data = referencePhotoData.photoBase64.replace(/^data:image\/\w+;base64,/, '');
      referencePhotoBuffer = Buffer.from(base64Data, 'base64');
    } else if (referencePhotoData.photoUrl) {
      // Baixar foto da URL
      const response = await axios.get(referencePhotoData.photoUrl, {
        responseType: 'arraybuffer'
      });
      referencePhotoBuffer = Buffer.from(response.data);
    } else {
      throw new HttpException(
        'Formato de foto de referência inválido',
        HttpStatus.BAD_REQUEST
      );
    }
    
    // 3. Preparar FormData para Python Service
    const formData = new FormData();
    
    // Foto de referência (do banco)
    formData.append('image1', referencePhotoBuffer, {
      filename: 'reference.jpg',
      contentType: 'image/jpeg',
    });
    
    // Foto capturada (do totem)
    formData.append('image2', capturedPhoto.buffer, {
      filename: 'captured.jpg',
      contentType: 'image/jpeg',
    });
    
    // 4. Enviar para Python Service
    this.logger.log('📤 Enviando fotos para serviço Python...');
    const pythonResponse = await axios.post(
      'http://localhost:8000/validate_face',
      formData,
      {
        headers: formData.getHeaders(),
        timeout: 30000,
      }
    );
    
    const pythonResult = pythonResponse.data;
    this.logger.log(`📥 Resultado Python: ${pythonResult.status} (${pythonResult.similarity})`);
    
    // 5. Mapear resposta do Python para formato do frontend
    const match = pythonResult.status === 'match';
    
    return {
      success: true,
      match,
      confidence: pythonResult.similarity,
      similarity: pythonResult.similarity,
      message: match 
        ? `Reconhecimento facial bem-sucedido (${(pythonResult.similarity * 100).toFixed(1)}% de similaridade)`
        : `Faces não correspondem (apenas ${(pythonResult.similarity * 100).toFixed(1)}% de similaridade)`,
      threshold: pythonResult.threshold,
      processing_time_ms: pythonResult.processing_time_ms,
    };
    
  } catch (error) {
    this.logger.error(`❌ Erro na validação facial: ${error.message}`, error.stack);
    
    if (error instanceof HttpException) {
      throw error;
    }
    
    throw new HttpException(
      {
        success: false,
        match: false,
        error: 'FacialValidationError',
        message: 'Erro ao validar reconhecimento facial',
        details: error.message,
      },
      HttpStatus.INTERNAL_SERVER_ERROR
    );
  }
}
```

## 📦 Dependências Necessárias

### Session Service (package.json)

```json
{
  "dependencies": {
    "@nestjs/platform-express": "^10.0.0",
    "axios": "^1.6.0",
    "form-data": "^4.0.0",
    "multer": "^1.4.5-lts.1"
  },
  "devDependencies": {
    "@types/multer": "^1.4.11"
  }
}
```

Instalar:
```bash
cd session-service
npm install @nestjs/platform-express axios form-data multer
npm install -D @types/multer
```

## 🚀 Como Testar

### 1. Iniciar Serviço Python

```powershell
cd facial-validation-service
.\venv\Scripts\activate
python -m app.main
```

Aguardar:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
✅ Face engine initialized successfully
```

### 2. Verificar Serviço Python

```powershell
curl http://localhost:8000/health
```

Deve retornar:
```json
{
  "status": "healthy",
  "model_loaded": true
}
```

### 3. Iniciar Session Service

```powershell
cd session-service
npm run start:dev
```

### 4. Testar no Totem

1. Abrir totem no Android
2. Fazer check-in com CPF `123.456.789-00`
3. Avançar para validação facial
4. Aguardar 2 segundos (câmera inicializa)
5. Tirar foto
6. Aguardar processamento (15-30 segundos)
7. Ver resultado: match/no_match

## 📊 Logs Esperados

**Frontend:**
```
LOG [FacialCapture] 🔍 Iniciando validação facial REAL...
LOG [FacialCapture] 📸 Foto capturada: URI presente
LOG [FacialCapture] ✅ Dados da sessão obtidos
LOG [FacialCapture] 📤 Enviando foto para validação no backend...
LOG [FacialCapture] 📥 Resultado da validação: {success: true, match: true}
LOG [FacialCapture] ✅ Reconhecimento facial BEM-SUCEDIDO!
LOG [FacialCapture] 📊 Confiança: 0.92
```

**Session Service:**
```
LOG 🔍 Validando facial para reserva: 1ff80213-8fb9-452b-8bcc-ed1163a3eef4
LOG 📤 Enviando fotos para serviço Python...
LOG 📥 Resultado Python: match (0.92)
```

**Python Service:**
```
INFO:     Validating faces: reference.jpg vs captured.jpg
INFO:     Validation completed: match (similarity: 0.920, time: 156.34ms)
```

## ⚠️ Tratamento de Erros

### Match = FALSE
- Frontend exibe: "Reconhecimento Não Autorizado"
- Opções: "Tentar Novamente" | "Ir para Recepção"

### Erro de Conexão
- Frontend exibe: "Erro na Validação - Serviço indisponível"
- Opções: "Tentar Novamente" | "Ir para Recepção"

### Foto de Referência Ausente
- Session Service retorna: 404
- Frontend exibe: "Reserva sem foto cadastrada. Procure a recepção."

## ✅ Checklist de Implementação

- [x] Delay de 2 segundos na câmera facial
- [x] Desmontagem completa da câmera QR
- [x] Validação facial no frontend (FacialCaptureScreen)
- [ ] Endpoint `/api/v1/totem/facial/validate` no Session Service
- [ ] Integração Session Service ↔ Python Service
- [ ] Buscar foto de referência do Booking Service
- [ ] Testes end-to-end

## 🎯 Próximos Passos

1. Implementar endpoint no Session Service
2. Iniciar serviço Python
3. Testar com dados reais do seed
4. Ajustar threshold se necessário (padrão: 0.65)
5. Implementar logging completo

**Serviço Python já está pronto!** Só falta integrar no Session Service. 🚀

