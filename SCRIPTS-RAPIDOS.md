# 🚀 Scripts Rápidos - CheckIn Express

## 📋 Resumo dos Scripts Criados

| Script | Descrição | Uso |
|--------|-----------|-----|
| **start-all.ps1** | Inicia TUDO (Web + Totem) | Sistema completo |
| **stop-all-services.ps1** | Para todos os serviços Node.js | Encerrar trabalho |
| **hotel-portal-microservices/start-all-services.ps1** | Apenas serviços Web | Desenvolvimento web |
| **CheckInExpress/totem-microservices/start-all-totem-services.ps1** | Apenas serviços Totem | Desenvolvimento totem |

---

## 🚀 INICIAR SISTEMA COMPLETO

### Opção 1: Tudo de Uma Vez (Web + Totem)

```powershell
cd C:\Users\Gabriel\Documentos\Checkin-integracao

# Iniciar infraestrutura + serviços web + serviços totem
.\start-all.ps1
```

**O que acontece:**
- ✅ Verifica se Docker está rodando
- ✅ Inicia containers (PostgreSQL, Redis, RabbitMQ, Kafka, Python Facial)
- ✅ Inicia 6 serviços do módulo web em janelas separadas
- ✅ Inicia frontend web
- ✅ Inicia 5 serviços do totem em janelas separadas

**Tempo:** ~60 segundos para tudo ficar pronto

---

### Opção 2: Apenas Módulo Web

```powershell
cd C:\Users\Gabriel\Documentos\Checkin-integracao\hotel-portal-microservices

.\start-all-services.ps1
```

**Inicia:**
- Gateway (3000)
- Auth Service (4001)
- Booking Service (4002)
- Guest Service (4003)
- Financial Service (4004)
- Notification Service (4005)
- Hotel Management (4006)
- Consumption Service (4007)
- Communication Service (4008)
- Frontend Web (3001)

---

### Opção 3: Apenas Módulo Totem

```powershell
cd C:\Users\Gabriel\Documentos\Checkin-integracao\CheckInExpress\totem-microservices

.\start-all-totem-services.ps1
```

**Inicia:**
- Session Service (5001)
- Validation Service (5002)
- Facial Service (5003)
- Notification Service (5004)
- WebSocket Service (5005)

---

## 📱 Frontend do Totem (Separado)

O frontend React Native do totem precisa ser iniciado manualmente após os serviços:

```powershell
cd C:\Users\Gabriel\Documentos\Checkin-integracao\CheckInExpress\totem-microservices\totem-frontend

npx expo start --lan
```

**Depois:** Escaneie o QR Code no dispositivo totem com Expo Go

---

## 🛑 PARAR TODOS OS SERVIÇOS

```powershell
cd C:\Users\Gabriel\Documentos\Checkin-integracao

.\stop-all-services.ps1
```

**O que acontece:**
- Lista todos os processos Node.js
- Pergunta se deseja parar
- Encerra todos os serviços

---

## 🔄 REINICIAR APENAS UM SERVIÇO

Se você modificou apenas um serviço específico:

```powershell
# 1. Encontrar a janela do serviço e fechar (Ctrl+C ou X)

# 2. Reabrir apenas ele
cd C:\Users\Gabriel\Documentos\Checkin-integracao\hotel-portal-microservices\hotel-management-service
npm run start:dev
```

---

## 📊 VERIFICAR STATUS

### Ver processos Node rodando:

```powershell
Get-Process node | Select-Object Id, ProcessName, @{Name="Memory(MB)";Expression={[math]::Round($_.WorkingSet64 / 1MB, 2)}}
```

### Ver portas em uso:

```powershell
netstat -ano | findstr "LISTENING" | findstr "3000 3001 4001 4002 4003 4004 4005 4006 5001 5002 5003 5004 5005"
```

### Testar endpoints:

```powershell
# Módulo Web
curl http://localhost:4006/api/v1/hotels  # Hotel Management
curl http://localhost:4001/api/v1/health  # Auth Service
curl http://localhost:3000/health         # Gateway

# Módulo Totem
curl http://localhost:5001/api/v1/totem/hotels  # Session Service
curl http://localhost:5003/health               # Facial Service

# Python Facial
curl http://localhost:8888/health
```

---

## 🐳 COMANDOS DOCKER ÚTEIS

```powershell
# Ver containers rodando
docker ps

# Iniciar infraestrutura
docker-compose -f docker-compose.integrated.yml up -d

# Parar infraestrutura (mantém dados)
docker-compose -f docker-compose.integrated.yml stop

# Parar e remover (deleta dados)
docker-compose -f docker-compose.integrated.yml down -v

# Ver logs de um container
docker logs -f postgres-auth
docker logs -f facial-validation-python
```

---

## 📝 WORKFLOW DIÁRIO

### Primeira vez do dia:

```powershell
cd C:\Users\Gabriel\Documentos\Checkin-integracao

# 1. Iniciar tudo
.\start-all.ps1

# 2. Aguardar 60 segundos

# 3. Acessar frontend web
start http://localhost:3001

# 4. Iniciar frontend totem
cd CheckInExpress\totem-microservices\totem-frontend
npx expo start --lan
```

### Desenvolvimento (já tudo rodando):

```powershell
# Modificou código? O serviço recarrega automaticamente (watch mode)
# Só salve o arquivo e aguarde ~5 segundos
```

### Fim do dia:

```powershell
cd C:\Users\Gabriel\Documentos\Checkin-integracao

# Parar serviços Node
.\stop-all-services.ps1

# Parar Docker (opcional - mantém dados)
docker-compose -f docker-compose.integrated.yml stop
```

---

## 🆘 TROUBLESHOOTING

### Porta já está em uso:

```powershell
# Ver qual processo está usando a porta
netstat -ano | findstr ":5001"

# Matar processo específico
taskkill /F /PID <PID_NUMBER>
```

### Limpar tudo e recomeçar:

```powershell
# 1. Parar tudo
Get-Process node | Stop-Process -Force
docker-compose -f docker-compose.integrated.yml down

# 2. Reiniciar
.\start-all.ps1
```

### Ver logs de erro:

```powershell
# Cada serviço mostra logs na sua janela
# Ou verifique os arquivos de log (se configurados)
```

---

## 🎯 ATALHOS ÚTEIS

### Abrir todos os Swaggers:

```powershell
start http://localhost:4001/api/docs  # Auth
start http://localhost:4002/api/docs  # Booking
start http://localhost:4003/api/docs  # Guest
start http://localhost:4004/api/docs  # Financial
start http://localhost:4006/api/docs  # Hotel Management
start http://localhost:5001/api/docs  # Session (Totem)
start http://localhost:8888/docs      # Python Facial
```

### Reinstalar dependências (se necessário):

```powershell
# Web
cd hotel-portal-microservices
Get-ChildItem -Directory | Where-Object { Test-Path "$($_.FullName)\package.json" } | ForEach-Object { 
    Write-Host "Instalando em $($_.Name)..." -ForegroundColor Cyan
    Set-Location $_.FullName
    npm install
}

# Totem
cd CheckInExpress\totem-microservices
Get-ChildItem -Directory | Where-Object { Test-Path "$($_.FullName)\package.json" } | ForEach-Object { 
    Write-Host "Instalando em $($_.Name)..." -ForegroundColor Cyan
    Set-Location $_.FullName
    npm install
}
```

---

## 📚 MAIS DOCUMENTAÇÃO

- **00-LEIA-ME-PRIMEIRO.md** - Visão geral do sistema
- **TOTEM-IMPLEMENTACAO-FINAL.md** - Implementação do totem
- **INTEGRACAO-COMPLETA-RESUMO.md** - Integração completa
- **PORTAS-MAPEAMENTO.md** - Mapeamento de portas

---

## 🎉 PRONTO!

Agora você tem **4 scripts principais**:

1. **`start-all.ps1`** - Inicia TUDO (recomendado)
2. **`hotel-portal-microservices/start-all-services.ps1`** - Apenas web
3. **`CheckInExpress/totem-microservices/start-all-totem-services.ps1`** - Apenas totem
4. **`stop-all-services.ps1`** - Para tudo

**Execute e seja feliz!** 🚀








