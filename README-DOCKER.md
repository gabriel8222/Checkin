# 🐳 CheckIn Express - Docker Compose

Sistema completo com todos os microserviços (Totem + Portal) rodando em containers Docker.

## 📋 Pré-requisitos

- **Docker Desktop** instalado e rodando
  - Download: https://www.docker.com/products/docker-desktop
  - Versão mínima: 20.10+
- **Docker Compose** (já incluído no Docker Desktop)
- **8GB de RAM** disponível (recomendado)
- **10GB de espaço em disco** para imagens e volumes

## 🚀 Início Rápido

### 1️⃣ Iniciar Todos os Serviços

```powershell
.\iniciar-docker.ps1
```

Este script irá:
- ✅ Verificar se Docker está instalado e rodando
- 🛑 Parar containers existentes
- 🧹 Limpar recursos não utilizados
- 🚀 Construir e iniciar todos os serviços
- 📊 Mostrar URLs e portas de todos os serviços

**⏳ Primeira execução**: Pode levar 10-15 minutos para baixar e construir todas as imagens.

### 2️⃣ Verificar Status

```powershell
docker-compose ps
```

### 3️⃣ Ver Logs de um Serviço

```powershell
.\ver-logs-docker.ps1 -Service totem-session-service
```

ou

```powershell
docker-compose logs -f totem-session-service
```

### 4️⃣ Parar Todos os Serviços

```powershell
.\parar-docker.ps1
```

ou

```powershell
docker-compose down
```

## 📡 Serviços e Portas

### 🌐 Web Portal (Hotel Management)

| Serviço | Porta | URL |
|---------|-------|-----|
| Gateway | 3000 | http://localhost:3000 |
| Frontend | 3001 | http://localhost:3001 |
| Auth Service | 4001 | http://localhost:4001 |
| Booking Service | 4002 | http://localhost:4002 |
| Guest Service | 4003 | http://localhost:4003 |
| Financial Service | 4004 | http://localhost:4004 |
| Notification Service | 4005 | http://localhost:4005 |
| Hotel Management | 4006 | http://localhost:4006 |
| Consumption Service | 4007 | http://localhost:4007 |
| Communication Service | 4008 | http://localhost:4008 |

### 🖥️ Totem Module

| Serviço | Porta | URL |
|---------|-------|-----|
| Session Service | 5001 | http://localhost:5001 |
| Validation Service | 5002 | http://localhost:5002 |
| Facial Service | 5003 | http://localhost:5003 |
| Notification Service | 5004 | http://localhost:5004 |
| WebSocket Service | 5005 | http://localhost:5005 |
| API Gateway (Kong) | 8000 | http://localhost:8000 |

### 🤖 Python Services

| Serviço | Porta | URL |
|---------|-------|-----|
| Facial Validation | 8000 | http://localhost:8000 |

### 💾 Databases (PostgreSQL)

| Database | Porta | Credentials |
|----------|-------|-------------|
| Auth | 5432 | auth_user / auth_password |
| Booking | 5433 | booking_user / booking_password |
| Guest | 5434 | guest_user / guest_password |
| Financial | 5435 | financial_user / financial_password |
| Notification | 5436 | notification_user / notification_password |
| Hotel Management | 5437 | hotel_management_user / hotel_management_password |
| Communication | 5438 | communication_user / communication_password |
| Consumption | 5439 | consumption_user / consumption_password |
| Sessions (Totem) | 5440 | postgres / postgres123 |
| Validations (Totem) | 5441 | postgres / postgres123 |
| Facial (Totem) | 5442 | postgres / postgres123 |

### 🔧 Infrastructure

| Serviço | Porta | Credenciais |
|---------|-------|-------------|
| Redis | 6379 | Password: redis123 |
| RabbitMQ | 5672 | admin / admin123 |
| RabbitMQ Management | 15672 | http://localhost:15672 |
| Kafka | 9092 | - |
| Zookeeper | 2181 | - |

## 🛠️ Comandos Úteis

### Ver logs de todos os serviços
```powershell
docker-compose logs -f
```

### Ver logs de um serviço específico
```powershell
docker-compose logs -f totem-session-service
```

### Reiniciar um serviço
```powershell
docker-compose restart totem-session-service
```

### Parar um serviço específico
```powershell
docker-compose stop totem-session-service
```

### Iniciar um serviço específico
```powershell
docker-compose start totem-session-service
```

### Reconstruir um serviço
```powershell
docker-compose up -d --build totem-session-service
```

### Ver status dos containers
```powershell
docker-compose ps
```

### Entrar no shell de um container
```powershell
docker exec -it totem-session-service sh
```

### Ver uso de recursos
```powershell
docker stats
```

### Limpar tudo (CUIDADO: remove volumes)
```powershell
docker-compose down -v
docker system prune -a
```

## 🔍 Troubleshooting

### Problema: "Docker não está rodando"
**Solução**: Inicie o Docker Desktop e aguarde ele estar completamente ativo.

### Problema: "Port already in use"
**Solução**: 
```powershell
# Ver o que está usando a porta
netstat -ano | findstr :5001

# Parar containers existentes
docker-compose down

# Ou matar o processo específico
taskkill /PID <PID> /F
```

### Problema: "Out of memory"
**Solução**: Aumente a memória do Docker Desktop:
- Docker Desktop → Settings → Resources → Memory → 8GB+

### Problema: Serviço não inicia
**Solução**:
```powershell
# Ver logs detalhados
docker-compose logs totem-session-service

# Reconstruir o serviço
docker-compose up -d --build totem-session-service
```

### Problema: Database connection error
**Solução**:
```powershell
# Verificar se o banco está rodando
docker-compose ps postgres-sessions

# Reiniciar o banco
docker-compose restart postgres-sessions

# Aguardar health check
docker-compose logs postgres-sessions
```

## 📊 Monitoramento

### Health Checks
Todos os serviços principais têm health checks configurados:

```powershell
# Ver status de saúde
docker-compose ps
```

### Logs Estruturados
Logs são salvos em:
- `/CheckInExpress/totem-microservices/session-service/logs`
- `/CheckInExpress/totem-microservices/validation-service/logs`
- `/CheckInExpress/totem-microservices/facial-service/logs`
- `/facial-validation-service/logs`

## 🔐 Segurança

### Senhas Padrão (MUDAR EM PRODUÇÃO!)
```
JWT_SECRET: your-super-secret-jwt-key-change-in-production
Redis: redis123
RabbitMQ: admin / admin123
PostgreSQL: ver tabela acima
```

### Mudar Senhas
Edite o `docker-compose.yml` e recrie os containers:
```powershell
docker-compose down
# Editar docker-compose.yml
docker-compose up -d
```

## 📦 Persistência de Dados

Todos os dados são armazenados em **Docker Volumes**:
- `postgres_*_data`: Dados dos bancos
- `redis_data`: Cache Redis
- `rabbitmq_data`: Mensagens RabbitMQ

### Backup de Volumes
```powershell
# Backup de um banco específico
docker exec postgres-booking pg_dump -U booking_user booking_db > backup.sql

# Restaurar
docker exec -i postgres-booking psql -U booking_user booking_db < backup.sql
```

## 🚀 Deploy em Produção

### Usando Docker Swarm
```powershell
docker stack deploy -c docker-compose.yml checkin-express
```

### Usando Kubernetes
Converter para Kubernetes:
```powershell
kompose convert -f docker-compose.yml
kubectl apply -f .
```

## 📞 Suporte

- 📧 Email: suporte@checkinexpress.com
- 📚 Documentação: [DOCUMENTATION_INDEX.md](../hotel-portal-microservices/DOCUMENTATION_INDEX.md)
- 🐛 Issues: GitHub Issues

---

✨ **CheckIn Express** - Sistema de Check-in Automatizado


