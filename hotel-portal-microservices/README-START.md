# 🚀 Hotel Portal Microservices - Guia de Início Rápido

Este guia mostra como iniciar todos os microserviços do Hotel Portal de uma só vez para testes.

## 📋 Pré-requisitos

- Node.js 18+ instalado
- npm 8+ instalado
- PowerShell (Windows) ou Bash (Linux/Mac)

## 🎯 Início Rápido - Opções Disponíveis!

### 🧠 Opção 1: Script Inteligente (Recomendado)
```powershell
# Detecta automaticamente se deve usar Docker ou modo local
npm run start:smart
```

### 🐳 Opção 2: Docker (Se Docker Desktop estiver rodando)
```powershell
# Passo 1: Iniciar bancos de dados
npm run start:databases

# Passo 2: Aguardar e iniciar microserviços
npm run dev
```

### 🏠 Opção 3: Modo Local (Sem Docker)
```powershell
# Ver instruções para configuração local
npm run start:local

# Depois configurar bancos locais e executar:
npm run dev
```

### 🚀 Opção 4: Docker Completo
```powershell
# Tudo via Docker (mais simples)
.\start-docker.ps1
```

## 🔧 Comandos Disponíveis

### Comandos Principais
```bash
# Iniciar todos os microserviços
npm run dev

# Instalar dependências de todos os serviços
npm run install:all

# Verificar status dos serviços
npm run status

# Verificar portas
.\check-ports.ps1
```

### Comandos Individuais
```bash
# Gateway (API principal)
npm run dev:gateway

# Microserviços
npm run dev:auth
npm run dev:guest
npm run dev:booking
npm run dev:payment
npm run dev:notification
npm run dev:hotel-management
npm run dev:consumption
npm run dev:communication

# Frontend
npm run dev:frontend
```

### Comandos Docker
```bash
# Iniciar com Docker
npm run docker:up

# Parar Docker
npm run docker:down

# Ver logs Docker
npm run logs:docker
```

## 🌐 URLs dos Serviços

| Serviço | Porta | URL | Descrição |
|---------|-------|-----|-----------|
| **Frontend** | 3001 | http://localhost:3001 | Interface do usuário |
| **Gateway** | 3000 | http://localhost:3000 | API Gateway principal |
| **Gateway Docs** | 3000 | http://localhost:3000/api/docs | Documentação Swagger |
| **Auth Service** | 4001 | http://localhost:4001 | Autenticação |
| **Booking Service** | 4002 | http://localhost:4002 | Reservas |
| **Guest Service** | 4003 | http://localhost:4003 | Hóspedes |
| **Payment Service** | 4004 | http://localhost:4004 | Pagamentos |
| **Notification Service** | 4005 | http://localhost:4005 | Notificações |
| **Hotel Management** | 4006 | http://localhost:4006 | Gestão de hotéis |
| **Consumption Service** | 4007 | http://localhost:4007 | Consumos |
| **Communication Service** | 4008 | http://localhost:4008 | Comunicação |

## 🔍 Verificação de Saúde

### Verificar se todos os serviços estão rodando:
```bash
npm run status
```

### Verificar portas específicas:
```powershell
.\check-ports.ps1
```

### Health checks individuais:
```bash
# Gateway
curl http://localhost:3000/health

# Auth Service
curl http://localhost:4001/health

# Booking Service
curl http://localhost:4002/health

# Guest Service
curl http://localhost:4003/health

# Payment Service
curl http://localhost:4004/health

# Notification Service
curl http://localhost:4005/health

# Hotel Management
curl http://localhost:4006/health

# Consumption Service
curl http://localhost:4007/health

# Communication Service
curl http://localhost:4008/health
```

## 🐛 Troubleshooting

### Problema: "npm não é reconhecido"
```powershell
# Verificar se Node.js está instalado
node --version
npm --version

# Se não estiver instalado, baixar de: https://nodejs.org/
```

### Problema: "Porta já em uso"
```powershell
# Verificar processos usando as portas
netstat -ano | findstr :3000
netstat -ano | findstr :3001

# Parar processo específico
taskkill /PID [PID] /F
```

### Problema: "Erro de conexão com API"
1. Verificar se o Gateway está rodando na porta 3000
2. Verificar se o frontend está configurado para `http://localhost:3000`
3. Verificar logs do Gateway: `npm run dev:gateway`

### Problema: "Dependências não instaladas"
```bash
# Instalar todas as dependências
npm run install:all

# Ou instalar individualmente
npm run install:gateway
npm run install:auth
# ... etc
```

## 📊 Monitoramento

### Logs em Tempo Real
```bash
# Ver logs de todos os serviços
npm run logs:docker

# Ver logs de serviço específico
docker-compose logs -f gateway
docker-compose logs -f auth-service
```

### Métricas
- **Prometheus**: http://localhost:9090
- **Grafana**: http://localhost:3002 (admin/admin)
- **Jaeger**: http://localhost:16686

## 🔒 Segurança

### Variáveis de Ambiente
Criar arquivo `.env` na raiz com:
```env
# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=15m

# Database URLs
DATABASE_URL_AUTH=postgresql://auth_user:auth_password@localhost:5432/auth_db
DATABASE_URL_BOOKING=postgresql://booking_user:booking_password@localhost:5433/booking_db
# ... etc

# Redis
REDIS_URL=redis://localhost:6379

# Kafka
KAFKA_BROKER=localhost:9092
```

## 📝 Notas Importantes

1. **Ordem de Inicialização**: O Gateway deve ser iniciado primeiro
2. **Portas**: Cada microserviço usa uma porta específica (3000-4008)
3. **Frontend**: Sempre se conecta ao Gateway (porta 3000), não diretamente aos microserviços
4. **Docker**: Alternativa para ambiente isolado
5. **Logs**: Use `Ctrl+C` para parar todos os serviços

## 🎉 Próximos Passos

Após iniciar todos os serviços:
1. Acesse http://localhost:3001 (Frontend)
2. Teste o login
3. Verifique a documentação em http://localhost:3000/api/docs
4. Monitore os logs para identificar problemas
