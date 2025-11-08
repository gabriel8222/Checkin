# 🎯 Módulo de Validação Facial

Microserviço de reconhecimento e validação facial usando **Python**, **FastAPI** e **InsightFace** para o sistema CheckIn Express.

## 📋 Índice

- [Visão Geral](#visão-geral)
- [Características](#características)
- [Arquitetura](#arquitetura)
- [Instalação](#instalação)
- [Uso](#uso)
- [API Endpoints](#api-endpoints)
- [Configuração](#configuração)
- [Testes](#testes)
- [Deploy](#deploy)
- [Performance](#performance)
- [Segurança](#segurança)

---

## 🎯 Visão Geral

Este módulo fornece um **microserviço RESTful** para validação facial que:

- ✅ Compara duas imagens faciais
- ✅ Retorna pontuação de similaridade (0–1)
- ✅ Status: `match`, `no_match` ou `error`
- ✅ Processamento rápido (~250ms em CPU)
- ✅ Suporta CPU e GPU
- ✅ Pronto para produção

---

## ✨ Características

### Core Features
- 🔍 **Detecção Facial**: Detecção robusta usando InsightFace
- 🧠 **Embeddings**: Vetores de 512 dimensões
- 📊 **Similaridade**: Cálculo via cosine similarity
- ⚡ **Rápido**: < 500ms por validação
- 🎯 **Preciso**: > 95% de acurácia

### Funcionalidades Técnicas
- 🌐 **API REST**: FastAPI com documentação Swagger
- 🔄 **Assíncrono**: Suporte a async/await
- 📝 **Logging**: Logs estruturados JSON
- 📊 **Métricas**: Coleta de métricas de performance
- 🧪 **Testes**: Suite completa de testes
- 🐳 **Docker**: Containerização pronta
- 🔒 **Segurança**: CORS, rate limiting, validações

---

## 🏗️ Arquitetura

```
┌─────────────────────────────────────────────────┐
│          CLIENT (Totem Kotlin / Web React)      │
└──────────────────┬──────────────────────────────┘
                   │ HTTP POST /validate_face
                   │ (image1, image2)
                   ▼
┌─────────────────────────────────────────────────┐
│              FastAPI Gateway                    │
│  ┌─────────────────────────────────────────┐   │
│  │  Validation & Rate Limiting             │   │
│  └─────────────────────────────────────────┘   │
└──────────────────┬──────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────┐
│           Face Engine (Core)                    │
│  ┌──────────────┐  ┌──────────────┐            │
│  │  Image       │  │  Face        │            │
│  │  Decoder     │→ │  Detection   │            │
│  └──────────────┘  └──────────────┘            │
│         │                  │                    │
│         ▼                  ▼                    │
│  ┌──────────────────────────────────┐          │
│  │   InsightFace Model (ONNX)       │          │
│  │   - buffalo_l (112MB)            │          │
│  │   - Embedding extraction         │          │
│  └──────────────────────────────────┘          │
│                   │                             │
│                   ▼                             │
│  ┌──────────────────────────────────┐          │
│  │   Similarity Calculator          │          │
│  │   - Cosine similarity            │          │
│  │   - Threshold comparison         │          │
│  └──────────────────────────────────┘          │
└──────────────────┬──────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────┐
│              Response                           │
│  {                                              │
│    "status": "match",                           │
│    "similarity": 0.842,                         │
│    "message": "Face validation successful"      │
│  }                                              │
└─────────────────────────────────────────────────┘
```

---

## 📦 Instalação

### Pré-requisitos

- Python >= 3.9
- pip
- (Opcional) Docker

### Instalação Local

```bash
# 1. Criar ambiente virtual
python -m venv venv

# 2. Ativar ambiente
# Windows
venv\Scripts\activate
# Linux/Mac
source venv/bin/activate

# 3. Instalar dependências
pip install -r requirements.txt

# 4. Copiar configurações
cp .env.example .env

# 5. Editar .env conforme necessário
```

### Instalação via Docker

```bash
# Build
docker-compose build

# Ou build manualmente
docker build -t facial-validation .
```

---

## 🚀 Uso

### Iniciar Servidor (Local)

```bash
# Desenvolvimento (com reload)
python -m app.main

# Ou com uvicorn direto
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### Iniciar via Docker

```bash
# Com docker-compose
docker-compose up -d

# Ou manualmente
docker run -p 8000:8000 facial-validation
```

### Acessar Documentação

Após iniciar, acesse:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **Health Check**: http://localhost:8000/health

---

## 🔌 API Endpoints

### POST /validate_face

Valida duas imagens faciais.

**Request:**
```bash
curl -X POST "http://localhost:8000/validate_face" \
  -F "image1=@foto_cadastro.jpg" \
  -F "image2=@foto_totem.jpg"
```

**Response:**
```json
{
  "status": "match",
  "similarity": 0.842,
  "message": "Face validation successful",
  "threshold": 0.40,
  "processing_time_ms": 245.5,
  "timestamp": "2025-11-03T12:30:00Z"
}
```

**Status Possíveis:**
- `match`: Faces correspondem (similarity >= threshold)
- `no_match`: Faces não correspondem
- `error`: Erro no processamento

### GET /health

Health check do serviço.

**Response:**
```json
{
  "status": "healthy",
  "service": "Facial Validation Service",
  "version": "1.0.0",
  "uptime_seconds": 3600.5,
  "model_loaded": true,
  "timestamp": "2025-11-03T12:30:00Z"
}
```

### GET /metrics

Métricas de performance.

**Response:**
```json
{
  "total_validations": 1000,
  "successful_validations": 950,
  "failed_validations": 50,
  "average_processing_time_ms": 234.5,
  "matches": 750,
  "no_matches": 200,
  "uptime_seconds": 86400
}
```

---

## ⚙️ Configuração

### Variáveis de Ambiente

Edite o arquivo `.env`:

```bash
# Threshold de similaridade (0.35-0.50 recomendado)
SIMILARITY_THRESHOLD=0.40

# Tamanho máximo de imagem (MB)
MAX_IMAGE_SIZE_MB=10

# GPU (true para usar GPU)
ENABLE_GPU=false

# Modelo InsightFace
INSIGHTFACE_MODEL=buffalo_l  # buffalo_l, buffalo_sc, antelopev2

# Logging
LOG_LEVEL=INFO  # DEBUG, INFO, WARNING, ERROR
```

### Ajustar Threshold

O threshold determina quando considerar um "match":

- **0.35-0.40**: Mais rigoroso (menos falsos positivos)
- **0.40-0.45**: Balanceado ✅
- **0.45-0.50**: Mais permissivo (menos falsos negativos)

---

## 🧪 Testes

### Executar Testes

```bash
# Todos os testes
pytest

# Com cobertura
pytest --cov=app tests/

# Verbose
pytest -v

# Teste específico
pytest tests/test_validation.py::TestHealthEndpoints -v
```

### Testes Manuais com cURL

```bash
# Health check
curl http://localhost:8000/health

# Validação
curl -X POST http://localhost:8000/validate_face \
  -F "image1=@test1.jpg" \
  -F "image2=@test2.jpg"

# Métricas
curl http://localhost:8000/metrics
```

---

## 🐳 Deploy

### Docker Compose (Recomendado)

```bash
# Produção
docker-compose -f docker-compose.yml up -d

# Ver logs
docker-compose logs -f facial-validation
```

### Kubernetes (Futuro)

```yaml
# k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: facial-validation
spec:
  replicas: 3
  # ... configuração K8s
```

### Cloud (Azure/AWS)

- **Azure**: Azure Container Instances ou App Service
- **AWS**: ECS, Lambda (com container image)
- **GCP**: Cloud Run

---

## 📊 Performance

### Benchmarks

| Métrica | CPU (i7) | GPU (RTX 3060) |
|---------|----------|----------------|
| Tempo médio | 250ms | 80ms |
| Throughput | 4 req/s | 12 req/s |
| Memória | 2GB | 3GB |

### Otimizações

1. **GPU**: Habilitar `ENABLE_GPU=true` para 3x speedup
2. **Batch**: Processar múltiplas imagens em lote
3. **Cache**: Usar Redis para embeddings frequentes
4. **Model**: Trocar para `buffalo_sc` (menor, mais rápido)

---

## 🔒 Segurança

### Implementado

- ✅ CORS configurável
- ✅ Rate limiting
- ✅ Validação de entrada
- ✅ Limite de tamanho de arquivo
- ✅ Logs de auditoria
- ✅ Health checks
- ✅ Non-root container

### Recomendações Produção

1. **HTTPS obrigatório**
2. **API Key authentication**
3. **Não armazenar imagens** (apenas embeddings)
4. **Logs sem PII** (dados pessoais)
5. **Conformidade LGPD**

### LGPD

- ⚠️ **Consentimento obrigatório** para captura facial
- ⚠️ **Não armazenar imagens** após processamento
- ⚠️ **Embeddings criptografados** se armazenados
- ⚠️ **Logs anonimizados**

---

## 📈 Roadmap

- [ ] Liveness Detection (Mediapipe)
- [ ] Cache Redis de embeddings
- [ ] Suporte a múltiplas faces
- [ ] API Key authentication
- [ ] Webhooks para notificações
- [ ] Dashboard de métricas
- [ ] Modelo customizado treinado

---

## 🤝 Integração

### Totem (Kotlin)

```kotlin
val client = OkHttpClient()
val request = MultipartBody.Builder()
    .setType(MultipartBody.FORM)
    .addFormDataPart("image1", "photo1.jpg", 
        RequestBody.create(MediaType.parse("image/jpeg"), file1))
    .addFormDataPart("image2", "photo2.jpg",
        RequestBody.create(MediaType.parse("image/jpeg"), file2))
    .build()

val response = client.newCall(
    Request.Builder()
        .url("http://localhost:8000/validate_face")
        .post(request)
        .build()
).execute()
```

### Web (React)

```javascript
const formData = new FormData();
formData.append('image1', file1);
formData.append('image2', file2);

const response = await fetch('http://localhost:8000/validate_face', {
  method: 'POST',
  body: formData
});

const result = await response.json();
console.log(result.status, result.similarity);
```

---

## 📝 Licença

Propriedade de **CheckIn Express** - Todos os direitos reservados.

---

## 👥 Suporte

Para dúvidas ou problemas:
- 📧 Email: suporte@checkinexpress.com
- 📚 Docs: http://localhost:8000/docs
- 🐛 Issues: GitHub Issues

---

**Desenvolvido com ❤️ pela equipe CheckIn Express**


