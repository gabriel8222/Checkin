# 🐳 Configuração Docker - CheckIn Express Microserviços

Este guia explica como configurar e executar todos os microserviços do CheckIn Express usando Docker.

## 📋 Pré-requisitos

- Docker Desktop instalado e rodando
- Docker Compose v2.0+
- Pelo menos 8GB de RAM disponível
- 20GB de espaço em disco livre

## 🚀 Início Rápido

### 1. Configurar Variáveis de Ambiente

```bash
# Copiar arquivo de exemplo
cp env.example .env

# Editar as variáveis conforme necessário
# Especialmente importante:
# - JWT_SECRET (gerar uma chave segura)
# - MAILER_SEND_API_KEY (sua chave da MailerSend)
```

### 2. Executar Scripts de Inicialização

#### Windows (PowerShell):

```powershell
# Executar script PowerShell
.\start-microservices.ps1

# Ou com parâmetros
.\start-microservices.ps1 -RemoveImages -SkipBuild
```

#### Linux/macOS (Bash):

```bash
# Executar script Bash
./start-microservices.sh
```

### 3. Verificar Status

```bash
# Ver status de todos os containers
docker-compose ps

# Ver logs de um serviço específico
docker-compose logs -f gateway

# Ver logs de todos os serviços
docker-compose logs -f
```

## 🏗️ Arquitetura dos Microserviços

### Serviços de Infraestrutura

- **Zookeeper**: Coordenação do Kafka
- **Kafka**: Message broker para comunicação assíncrona
- **Redis**: Cache e sessões
- **PostgreSQL**: Bancos de dados (um por microserviço)

### Microserviços de Negócio

- **Gateway** (3000): API Gateway e roteamento
- **Auth Service** (4001): Autenticação e autorização
- **Booking Service** (4002): Gestão de reservas
- **Guest Service** (4003): Gestão de hóspedes
- **Payment Service** (4004): Processamento de pagamentos
- **Notification Service** (4005): Notificações e emails
- **Hotel Management Service** (4006): Gestão de hotéis
- **Consumption Service** (4007): Controle de consumo
- **Communication Service** (4008): Comunicação interna

### Observabilidade

- **Prometheus** (9090): Métricas e monitoramento
- **Grafana** (3000): Dashboards (admin/admin)
- **Jaeger** (16686): Tracing distribuído

### Frontend

- **Frontend** (3001): Interface web do portal

## 🔧 Comandos Úteis

### Gerenciamento de Containers

```bash
# Parar todos os serviços
docker-compose down

# Parar e remover volumes
docker-compose down -v

# Parar e remover imagens
docker-compose down --rmi all

# Reiniciar um serviço específico
docker-compose restart gateway

# Rebuild de um serviço
docker-compose build gateway
docker-compose up -d gateway
```

### Logs e Debugging

```bash
# Logs em tempo real de todos os serviços
docker-compose logs -f

# Logs de um serviço específico
docker-compose logs -f auth-service

# Logs com timestamp
docker-compose logs -f -t

# Entrar no container
docker-compose exec gateway sh
```

### Banco de Dados

```bash
# Executar migrations
docker-compose exec auth-service npx prisma migrate deploy

# Abrir Prisma Studio
docker-compose exec auth-service npx prisma studio

# Seed do banco
docker-compose exec auth-service npx prisma db seed
```

## 🌐 URLs de Acesso

| Serviço    | URL                    | Descrição                |
| ---------- | ---------------------- | ------------------------ |
| Gateway    | http://localhost:3000  | API Gateway              |
| Frontend   | http://localhost:3001  | Portal Web               |
| Grafana    | http://localhost:3000  | Dashboards (admin/admin) |
| Jaeger     | http://localhost:16686 | Tracing                  |
| Prometheus | http://localhost:9090  | Métricas                 |

### Microserviços (Acesso Direto)

| Serviço          | Porta | Health Check                 |
| ---------------- | ----- | ---------------------------- |
| Auth             | 4001  | http://localhost:4001/health |
| Booking          | 4002  | http://localhost:4002/health |
| Guest            | 4003  | http://localhost:4003/health |
| Payment          | 4004  | http://localhost:4004/health |
| Notification     | 4005  | http://localhost:4005/health |
| Hotel Management | 4006  | http://localhost:4006/health |
| Consumption      | 4007  | http://localhost:4007/health |
| Communication    | 4008  | http://localhost:4008/health |

## 🔍 Troubleshooting

### Problemas Comuns

#### 1. Porta já em uso

```bash
# Verificar processos usando as portas
netstat -tulpn | grep :3000

# Parar processo específico
sudo kill -9 <PID>
```

#### 2. Containers não iniciam

```bash
# Verificar logs de erro
docker-compose logs [service-name]

# Verificar se Docker tem recursos suficientes
docker system df
docker system prune  # Limpar recursos não utilizados
```

#### 3. Problemas de conectividade entre serviços

```bash
# Testar conectividade entre containers
docker-compose exec gateway ping auth-service

# Verificar rede Docker
docker network ls
docker network inspect hotel-portal-microservices_hotel_network
```

#### 4. Problemas de banco de dados

```bash
# Verificar se PostgreSQL está rodando
docker-compose exec postgres-auth pg_isready

# Conectar ao banco
docker-compose exec postgres-auth psql -U auth_user -d auth_db
```

### Limpeza Completa

```bash
# Parar tudo e remover volumes
docker-compose down -v --remove-orphans

# Remover imagens
docker-compose down --rmi all

# Limpar sistema Docker
docker system prune -a --volumes
```

## 📊 Monitoramento

### Health Checks

Todos os microserviços expõem endpoints de health check:

- `GET /health` - Status básico
- `GET /metrics` - Métricas Prometheus

### Logs Estruturados

Os logs seguem o formato JSON estruturado com:

- Timestamp
- Level (info, warn, error)
- Service name
- Request ID
- User ID (quando aplicável)

### Métricas Importantes

- Request rate e latência
- Error rate por serviço
- Database connection pool
- Memory e CPU usage
- Kafka consumer lag

## 🔐 Segurança

### Variáveis Sensíveis

- `JWT_SECRET`: Deve ser uma string aleatória forte
- `MAILER_SEND_API_KEY`: Chave da API MailerSend
- Senhas de banco: Usar senhas fortes em produção

### Network Security

- Todos os serviços rodam em rede interna
- Apenas o Gateway e Frontend são expostos externamente
- Comunicação entre serviços usa HTTP interno

## 🚀 Deploy em Produção

Para deploy em produção, considere:

1. **Variáveis de Ambiente**: Usar secrets management
2. **SSL/TLS**: Configurar HTTPS
3. **Load Balancer**: Para alta disponibilidade
4. **Monitoring**: Configurar alertas
5. **Backup**: Estratégia de backup dos bancos
6. **Scaling**: Configurar auto-scaling

## 📞 Suporte

Para problemas ou dúvidas:

1. Verificar logs dos serviços
2. Consultar este documento
3. Verificar issues no repositório
4. Contatar a equipe de desenvolvimento
