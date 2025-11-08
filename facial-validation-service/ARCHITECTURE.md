# 🏗️ Arquitetura do Módulo de Validação Facial

## 📐 Diagrama de Componentes

```
facial-validation-service/
│
├── app/                          # Aplicação principal
│   ├── main.py                   # FastAPI app e endpoints
│   ├── config.py                 # Configurações (Pydantic Settings)
│   │
│   ├── core/                     # Lógica de negócio
│   │   ├── face_engine.py        # Motor de reconhecimento facial
│   │   └── utils.py              # Funções utilitárias
│   │
│   └── models/                   # Modelos Pydantic
│       └── responses.py          # Schemas de resposta
│
├── tests/                        # Testes
│   └── test_validation.py
│
├── models/                       # Modelos ML (InsightFace)
├── logs/                         # Logs da aplicação
├── temp/                         # Arquivos temporários
│
├── requirements.txt              # Dependências Python
├── Dockerfile                    # Container Docker
├── docker-compose.yml            # Orquestração
├── .env.example                  # Variáveis de ambiente
└── README.md                     # Documentação
```

---

## 🔄 Fluxo de Processamento

### 1. Requisição HTTP

```
Cliente → POST /validate_face
  ├─ image1 (multipart/form-data)
  └─ image2 (multipart/form-data)
```

### 2. Validação de Entrada (main.py)

```python
- Validar formato do arquivo (.jpg, .jpeg, .png)
- Validar tamanho (< 10MB)
- Validar content-type
```

### 3. Processamento de Imagem (face_engine.py)

```python
decode_image(bytes) → np.ndarray
  ├─ Converter bytes → NumPy array
  ├─ Decodificar com OpenCV
  └─ Validar dimensões mínimas
```

### 4. Detecção Facial (InsightFace)

```python
detect_face(image) → face_info
  ├─ face_app.get(image)
  ├─ Detectar face(s)
  ├─ Extrair embedding (512-dim)
  ├─ Extrair bbox, landmarks
  └─ Calcular detection confidence
```

### 5. Cálculo de Similaridade

```python
calculate_similarity(emb1, emb2) → float
  ├─ Normalizar embeddings
  ├─ Calcular cosine similarity
  └─ Retornar score [0, 1]
```

### 6. Decisão de Match

```python
is_match = similarity >= threshold
status = "match" if is_match else "no_match"
```

### 7. Resposta JSON

```json
{
  "status": "match",
  "similarity": 0.842,
  "message": "...",
  "threshold": 0.40,
  "processing_time_ms": 245.5
}
```

---

## 🧩 Componentes Principais

### 1. FastAPI Application (main.py)

**Responsabilidades:**
- Gerenciar ciclo de vida da aplicação
- Definir endpoints REST
- Validar requisições
- Serializar respostas
- Tratar exceções
- CORS e middleware

**Endpoints:**
- `GET /` - Root
- `GET /health` - Health check
- `POST /validate_face` - Validação principal
- `GET /metrics` - Métricas

### 2. Face Engine (face_engine.py)

**Responsabilidades:**
- Carregar modelo InsightFace
- Decodificar imagens
- Detectar faces
- Extrair embeddings
- Calcular similaridade

**Métodos principais:**
```python
class FaceEngine:
    _load_model()           # Carrega InsightFace
    decode_image(bytes)     # Bytes → NumPy
    detect_face(img)        # Detecta face
    calculate_similarity()  # Cosine similarity
    validate_faces()        # Orquestra validação
```

### 3. Configuration (config.py)

**Responsabilidades:**
- Carregar variáveis de ambiente
- Validar configurações
- Fornecer settings globais

**Configurações principais:**
- Thresholds
- Limites de arquivo
- Paths
- GPU/CPU
- Logging

### 4. Models (responses.py)

**Responsabilidades:**
- Definir schemas Pydantic
- Validar respostas
- Documentar API

**Modelos:**
- `FaceValidationResponse`
- `HealthCheckResponse`
- `ErrorResponse`
- `MetricsResponse`

### 5. Utils (utils.py)

**Responsabilidades:**
- Logging
- Métricas
- Validações auxiliares
- Formatação de respostas

**Utilidades:**
- `setup_logging()`
- `MetricsCollector`
- `validate_image_size()`
- `validate_image_format()`

---

## 🔧 Tecnologias e Bibliotecas

### Core Stack

| Tecnologia | Versão | Uso |
|------------|--------|-----|
| Python | 3.11+ | Linguagem base |
| FastAPI | 0.109.0 | Framework web |
| Uvicorn | 0.27.0 | Servidor ASGI |
| Pydantic | 2.5.3 | Validação de dados |

### Machine Learning

| Biblioteca | Versão | Uso |
|------------|--------|-----|
| InsightFace | 0.7.3 | Reconhecimento facial |
| ONNXRuntime | 1.16.3 | Inferência de modelo |
| OpenCV | 4.9.0 | Processamento de imagem |
| NumPy | 1.24.3 | Operações numéricas |

### Utilitários

| Biblioteca | Uso |
|------------|-----|
| python-multipart | Upload de arquivos |
| python-dotenv | Variáveis de ambiente |
| pytest | Testes |
| redis | Cache (opcional) |

---

## 🎯 Padrões de Design Utilizados

### 1. Singleton Pattern
```python
# face_engine.py
face_engine: Optional[FaceEngine] = None

def get_face_engine() -> FaceEngine:
    global face_engine
    if face_engine is None:
        face_engine = FaceEngine()
    return face_engine
```

**Por quê?** 
- Modelo carregado uma única vez
- Compartilhado entre requisições
- Economiza memória

### 2. Dependency Injection
```python
@app.post("/validate_face")
async def validate_face(
    engine: FaceEngine = Depends(get_face_engine)
):
    ...
```

**Por quê?**
- Testável
- Desacoplado
- Gerenciado pelo FastAPI

### 3. Settings Pattern
```python
class Settings(BaseSettings):
    SERVICE_NAME: str = "..."
    THRESHOLD: float = 0.40
    
    class Config:
        env_file = ".env"

settings = Settings()
```

**Por quê?**
- Configurações centralizadas
- Type-safe
- Validação automática

### 4. Factory Pattern (implícito)
```python
# utils.py
def format_error_response(type, message, details):
    return {
        "error": type,
        "message": message,
        "details": details,
        "timestamp": datetime.utcnow()
    }
```

**Por quê?**
- Respostas consistentes
- Fácil manutenção

---

## 📊 Fluxo de Dados

```
┌─────────────┐
│   Cliente   │
└──────┬──────┘
       │ POST /validate_face
       │ (image1, image2)
       ▼
┌─────────────────────────────────┐
│      FastAPI Middleware         │
│  - CORS                         │
│  - Rate Limiting                │
│  - Request Validation           │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────────────────────────┐
│     validate_face()             │
│  1. Validar formato             │
│  2. Validar tamanho             │
│  3. Ler bytes                   │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────────────────────────┐
│  FaceEngine.validate_faces()    │
│  ┌───────────────────────────┐  │
│  │ decode_image(image1)      │  │
│  └───────────────────────────┘  │
│  ┌───────────────────────────┐  │
│  │ decode_image(image2)      │  │
│  └───────────────────────────┘  │
│  ┌───────────────────────────┐  │
│  │ detect_face(img1)         │  │
│  │  → embedding1             │  │
│  └───────────────────────────┘  │
│  ┌───────────────────────────┐  │
│  │ detect_face(img2)         │  │
│  │  → embedding2             │  │
│  └───────────────────────────┘  │
│  ┌───────────────────────────┐  │
│  │ calculate_similarity()    │  │
│  │  → cosine_sim(emb1,emb2)  │  │
│  └───────────────────────────┘  │
│  ┌───────────────────────────┐  │
│  │ Comparar com threshold    │  │
│  │  → status (match/no_match)│  │
│  └───────────────────────────┘  │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────────────────────────┐
│  Response Serialization         │
│  - FaceValidationResponse       │
│  - JSON encoding                │
│  - Métricas                     │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────┐
│   Cliente   │
│   {JSON}    │
└─────────────┘
```

---

## 🔒 Segurança

### Camadas de Segurança

1. **Input Validation**
   - Formato de arquivo
   - Tamanho máximo
   - Content-type

2. **Rate Limiting**
   - Limite de requisições por minuto
   - Previne DDoS

3. **Error Handling**
   - Sem stack traces em produção
   - Logs sanitizados

4. **CORS**
   - Origins configuráveis
   - Credentials controlados

5. **Docker**
   - Non-root user
   - Minimal image
   - Read-only filesystem

---

## 🚀 Performance

### Otimizações Implementadas

1. **Async/Await**
   - I/O não-bloqueante
   - Melhor concorrência

2. **Singleton Model**
   - Modelo carregado uma vez
   - Compartilhado entre requisições

3. **NumPy Vectorization**
   - Operações otimizadas
   - SIMD quando disponível

4. **ONNX Runtime**
   - Inferência otimizada
   - Suporte CPU/GPU

### Benchmarks

**CPU (Intel i7-10700)**
- Detection: ~150ms
- Embedding extraction: ~80ms
- Similarity: ~5ms
- **Total: ~250ms**

**GPU (RTX 3060)**
- Detection: ~40ms
- Embedding extraction: ~30ms
- Similarity: ~5ms
- **Total: ~80ms**

---

## 🔄 Escalabilidade

### Horizontal Scaling

```yaml
# Kubernetes example
replicas: 3
resources:
  requests:
    memory: "2Gi"
    cpu: "1"
  limits:
    memory: "4Gi"
    cpu: "2"
```

### Load Balancing

```
       ┌─────────────┐
       │   Nginx     │
       │ Load Balancer│
       └──────┬──────┘
              │
     ┌────────┼────────┐
     │        │        │
┌────▼───┐ ┌──▼────┐ ┌▼──────┐
│ Pod 1  │ │ Pod 2 │ │ Pod 3 │
│ :8000  │ │ :8000 │ │ :8000 │
└────────┘ └───────┘ └───────┘
```

### Cache Strategy (Futuro)

```
Request → Check Redis → 
  ├─ Hit: Return cached embedding
  └─ Miss: Process → Cache → Return
```

---

## 📈 Monitoramento

### Métricas Coletadas

- `total_validations` - Total de validações
- `successful_validations` - Validações bem-sucedidas
- `failed_validations` - Validações com erro
- `average_processing_time_ms` - Tempo médio
- `matches` - Total de matches
- `no_matches` - Total de no matches

### Logs

```json
{
  "timestamp": "2025-11-03T12:30:00Z",
  "level": "INFO",
  "message": "Validation completed",
  "status": "match",
  "similarity": 0.842,
  "processing_time_ms": 245.5
}
```

---

**Documentação mantida pela equipe CheckIn Express**


