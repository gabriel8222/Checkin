# 🐳 Hotel Portal Microservices - Docker Setup

Este documento contém instruções para executar todos os microserviços do Hotel Portal usando Docker.

## 📋 Pré-requisitos

- Docker Desktop instalado e rodando
- Docker Compose v2.0+
- PowerShell (Windows) ou Bash (Linux/Mac)

## 🚀 Início Rápido

### 1. Preparar Ambiente

```powershell
# No PowerShell (Windows)
cd hotel-portal-microservices

# Copiar arquivo de ambiente (opcional)
copy env.docker.example .env.docker
```

### 2. Iniciar Todos os Serviços

```powershell
# Usar o script automatizado
.\start-docker.ps1

# OU executar manualmente
docker-compose up -d
```

### 3. Verificar Status

```powershell
# Ver status dos containers
docker-compose ps

# Ver logs de um serviço específico
docker-compose logs -f gateway
docker-compose logs -f auth-service
docker-compose logs -f frontend
```

## 🌐 URLs dos Serviços

| Serviço | URL | Descrição |
|---------|-----|-----------|
| **Frontend** | http://localhost:3001 | Interface do usuário |
| **Gateway API** | http://localhost:3000 | API Gateway principal |
| **Gateway Docs** | http://localhost:3000/api/docs | Documentação Swagger |
| **Grafana** | http://localhost:3002 | Dashboards (admin/admin) |
| **Prometheus** | http://localhost:9090 | Métricas |
| **Jaeger** | http://localhost:16686 | Tracing distribuído |

### Microserviços Individuais

| Serviço | Porta | URL |
|---------|-------|-----|
| Auth Service | 4001 | http://localhost:4001 |
| Booking Service | 4002 | http://localhost:4002 |
| Guest Service | 4003 | http://localhost:4003 |
| Payment Service | 4004 | http://localhost:4004 |
| Notification Service | 4005 | http://localhost:4005 |
| Hotel Management | 4006 | http://localhost:4006 |
| Consumption Service | 4007 | http://localhost:4007 |
| Communication Service | 4008 | http://localhost:4008 |

## 🔧 Comandos Úteis

### Gerenciar Containers

```powershell
# Parar todos os serviços
docker-compose down

# Parar e remover volumes
docker-compose down -v

# Reconstruir imagens
docker-compose build --no-cache

# Ver logs em tempo real
docker-compose logs -f [service-name]

# Executar comando em container
docker-compose exec [service-name] [command]
```

### Verificar Saúde dos Serviços

```powershell
# Health checks
curl http://localhost:3000/health  # Gateway
curl http://localhost:4001/health  # Auth
curl http://localhost:4002/health  # Booking
curl http://localhost:4003/health  # Guest
curl http://localhost:4004/health  # Payment
curl http://localhost:4005/health  # Notification
curl http://localhost:4006/health  # Hotel Management
curl http://localhost:4007/health  # Consumption
curl http://localhost:4008/health  # Communication
```

### Migrações de Banco de Dados

```powershell
# Executar migrações Prisma em cada serviço
docker-compose exec auth-service npx prisma migrate deploy
docker-compose exec booking-service npx prisma migrate deploy
docker-compose exec guest-service npx prisma migrate deploy
docker-compose exec payment-service npx prisma migrate deploy
docker-compose exec notification-service npx prisma migrate deploy
docker-compose exec hotel-management-service npx prisma migrate deploy
docker-compose exec consumption-service npx prisma migrate deploy
docker-compose exec communication-service npx prisma migrate deploy
```

### Seeds de Dados

```powershell
# Popular bancos com dados de exemplo
docker-compose exec auth-service npx prisma db seed
docker-compose exec booking-service npx prisma db seed
docker-compose exec guest-service npx prisma db seed
docker-compose exec payment-service npx prisma db seed
docker-compose exec notification-service npx prisma db seed
docker-compose exec hotel-management-service npx prisma db seed
docker-compose exec consumption-service npx prisma db seed
docker-compose exec communication-service npx prisma db seed
```

## 🐛 Troubleshooting

### Problemas Comuns

1. **Porta já em uso**
   ```powershell
   # Verificar processos usando a porta
   netstat -ano | findstr :3000
   
   # Parar processo específico
   taskkill /PID [PID] /F
   ```

2. **Container não inicia**
   ```powershell
   # Ver logs detalhados
   docker-compose logs [service-name]
   
   # Verificar status
   docker-compose ps
   ```

3. **Problemas de rede**
   ```powershell
   # Verificar redes Docker
   docker network ls
   docker network inspect hotel-portal-microservices_hotel_network
   ```

4. **Problemas de banco de dados**
   ```powershell
   # Conectar ao banco
   docker-compose exec postgres-auth psql -U auth_user -d auth_db
   
   # Verificar tabelas
   \dt
   ```

### Limpar Ambiente

```powershell
# Parar e remover tudo
docker-compose down -v --rmi all

# Limpar sistema Docker
docker system prune -a

# Remover volumes órfãos
docker volume prune
```

## 📊 Monitoramento

### Métricas
- **Prometheus**: http://localhost:9090
- **Grafana**: http://localhost:3002 (admin/admin)

### Logs Centralizados
```powershell
# Ver todos os logs
docker-compose logs

# Filtrar por nível
docker-compose logs | grep ERROR
docker-compose logs | grep WARN
```

### Health Checks
Todos os serviços expõem endpoints de health check:
- `/health` - Status geral
- `/metrics` - Métricas Prometheus

## 🔒 Segurança

### Variáveis Sensíveis
Atualize as seguintes variáveis no arquivo `.env.docker`:
- `JWT_SECRET`
- `MERCADO_PAGO_ACCESS_TOKEN`
- `MERCADO_PAGO_WEBHOOK_SECRET`
- `MAILER_SEND_API_KEY`

### Produção
Para ambiente de produção:
1. Use secrets do Docker
2. Configure HTTPS
3. Ative autenticação nos serviços de monitoramento
4. Configure firewall adequadamente

## 📝 Notas Importantes

- Os bancos de dados são persistidos em volumes Docker
- As configurações de rede permitem comunicação entre serviços
- O frontend se comunica com o backend através do Gateway
- Todos os serviços têm health checks configurados
- O sistema de observabilidade (Prometheus, Grafana, Jaeger) está incluído



