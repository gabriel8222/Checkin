# 🚀 Quick Start - Validação Facial

Guia rápido para rodar o serviço em **5 minutos**.

---

## ⚡ Método 1: Docker (Recomendado)

```bash
# 1. Entrar no diretório
cd facial-validation-service

# 2. Build e iniciar
docker-compose up -d

# 3. Verificar status
docker-compose ps

# 4. Ver logs
docker-compose logs -f

# 5. Testar
curl http://localhost:8000/health
```

**Pronto!** Acesse http://localhost:8000/docs

---

## 💻 Método 2: Local (Python)

### Windows

```powershell
# 1. Criar ambiente virtual
python -m venv venv

# 2. Ativar
.\venv\Scripts\activate

# 3. Instalar dependências
pip install -r requirements.txt

# 4. Iniciar
python -m app.main
```

### Linux/Mac

```bash
# 1. Criar ambiente virtual
python3 -m venv venv

# 2. Ativar
source venv/bin/activate

# 3. Instalar dependências
pip install -r requirements.txt

# 4. Iniciar
python -m app.main
```

**Pronto!** Acesse http://localhost:8000/docs

---

## 🧪 Testar o Serviço

### 1. Health Check

```bash
curl http://localhost:8000/health
```

### 2. Validar Faces

```bash
curl -X POST "http://localhost:8000/validate_face" \
  -F "image1=@sua_foto1.jpg" \
  -F "image2=@sua_foto2.jpg"
```

### 3. Ver Métricas

```bash
curl http://localhost:8000/metrics
```

---

## 📚 Próximos Passos

1. ✅ Leia o [README.md](README.md) completo
2. ✅ Configure o `.env` conforme necessário
3. ✅ Ajuste o `SIMILARITY_THRESHOLD`
4. ✅ Execute os testes: `pytest`
5. ✅ Integre com seu sistema

---

## 🆘 Problemas Comuns

### Erro: Model not found

**Solução**: O modelo será baixado automaticamente na primeira execução. Aguarde alguns minutos.

### Erro: CUDA not available

**Solução**: Normal se não tiver GPU. O serviço funcionará em CPU. Configure `ENABLE_GPU=false` no `.env`.

### Erro: Port already in use

**Solução**: Mude a porta no `.env`: `PORT=8001`

---

**Tudo funcionando?** Parabéns! 🎉

Agora você pode começar a integrar com o totem ou web app.


