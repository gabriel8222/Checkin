# Hotel Portal - Microservices Architecture

Sistema completo de gestão hoteleira com arquitetura de microsserviços, construído com NestJS, TypeScript, e seguindo princípios de Clean Architecture + DDD.

## 🏗️ Arquitetura

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Mobile App    │    │   Toten App     │
│   (Next.js)     │    │   (React Native)│    │   (Android)     │
│   Port 3001     │    │   (Futuro)      │    │   (Futuro)      │
└─────────┬───────┘    └─────────┬───────┘    └─────────┬───────┘
          │                      │                      │
          └──────────────────────┼──────────────────────┘
                                 │
                    ┌─────────────▼─────────────┐
                    │      API Gateway          │
                    │      (Port 3000)          │
                    └─────────────┬─────────────┘
                                  │
        ┌─────────────────────────┼─────────────────────────┐
        │                         │                         │
┌───────▼───────┐    ┌───────────▼───────────┐    ┌───────▼───────┐
│ Auth Service  │    │  Booking Service      │    │ Guest Service │
│ (Port 4001)   │    │  (Port 4002)          │    │ (Port 4003)   │
└───────────────┘    └───────────────────────┘    └───────────────┘
        │                         │                         │
        └─────────────────────────┼─────────────────────────┘
                                  │
        ┌─────────────────────────┼─────────────────────────┐
        │                         │                         │
┌───────▼───────┐    ┌───────────▼───────────┐    ┌───────▼───────┐
│Payment Service│    │Notification Service   │    │Hotel Mgmt Svc │
│ (Port 4004)   │    │ (Port 4005)           │    │ (Port 4006)   │
└───────────────┘    └───────────────────────┘    └───────────────┘
        │                         │                         │
        └─────────────────────────┼─────────────────────────┘
                                  │
        ┌─────────────────────────┼─────────────────────────┐
        │                         │                         │
┌───────▼───────┐    ┌───────────▼───────────┐    ┌───────▼───────┐
│Consumption Svc│    │Communication Service  │    │   Kafka       │
│ (Port 4007)   │    │ (Port 4008)           │    │ (Port 9092)   │
└───────────────┘    └───────────────────────┘    └───────────────┘
        │                         │                         │
        └─────────────────────────┼─────────────────────────┘
                                  │
                    ┌─────────────▼─────────────┐
                    │   Observability Stack    │
                    │ Prometheus + Grafana +   │
                    │ Jaeger + Redis + Postgres│
                    └───────────────────────────┘
```

## 🚀 Tecnologias

### Backend

- **NestJS** - Framework Node.js
- **TypeScript** - Linguagem principal
- **Prisma** - ORM para banco de dados
- **PostgreSQL** - Banco de dados principal
- **Redis** - Cache e sessões
- **Kafka** - Event streaming
- **JWT** - Autenticação
- **Docker** - Containerização

### Observabilidade

- **Pino** - Logging estruturado
- **Prometheus** - Métricas e monitoramento
- **Grafana** - Dashboards e visualização
- **OpenTelemetry** - Tracing distribuído
- **Jaeger** - Visualização de traces

### Frontend

- **Next.js** - Framework React
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Zustand** - State management
- **React Query** - Data fetching

## 📁 Estrutura do Projeto

```
hotel-portal-microservices/
├── infra/                           # Infraestrutura comum
│   ├── scripts/                    # Scripts de deploy
│   ├── ci-cd-templates/            # Templates CI/CD
│   ├── prometheus/                 # Configuração Prometheus
│   └── grafana/                    # Dashboards e configuração Grafana
├── gateway/                        # API Gateway (Port 3000)
├── auth-service/                   # Serviço de autenticação (Port 4001)
├── booking-service/                # Serviço de reservas (Port 4002)
├── guest-service/                  # Serviço de hóspedes (Port 4003)
├── payment-service/                # Serviço de pagamentos (Port 4004)
├── notification-service/           # Serviço de notificações (Port 4005)
├── hotel-management-service/       # Gestão de usuários do hotel (Port 4006)
├── consumption-service/            # Gestão de consumos (Port 4007)
├── communication-service/          # Comunicação hóspede-hotel (Port 4008)
├── frontend/                       # Interface web Next.js (Port 3001)
├── docker-compose.yml              # Orquestração de containers
├── env.example                     # Variáveis de ambiente
└── README.md                       # Este arquivo
```

## 🛠️ Instalação e Configuração

### Pré-requisitos

- Docker e Docker Compose
- Node.js 18+
- Git

### 1. Clone o repositório

```bash
git clone <repository-url>
cd hotel-portal-microservices
```

### 2. Configure as variáveis de ambiente

```bash
# Copie o arquivo de exemplo
cp env.example .env

# Edite as variáveis conforme necessário
nano .env
```

#### Variáveis de Ambiente Principais

```bash
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/hotel_portal"

# JWT
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_SECRET="your-refresh-secret"
JWT_REFRESH_EXPIRES_IN="7d"

# Kafka
KAFKA_BROKER="localhost:9092"
KAFKA_CLIENT_ID="hotel-portal"

# Redis
REDIS_HOST="localhost"
REDIS_PORT="6379"
REDIS_PASSWORD=""

# Observability
LOG_LEVEL="info"
PROMETHEUS_ENDPOINT="http://localhost:9090"
GRAFANA_URL="http://localhost:3000"
JAEGER_UI_URL="http://localhost:16686"

# External APIs
STRIPE_SECRET_KEY="sk_test_..."
MERCADO_PAGO_ACCESS_TOKEN="APP_USR_..."
MAILERSEND_API_KEY="mlsn_..."

# Frontend
NEXT_PUBLIC_API_URL="http://localhost:3000"
```

### 3. Inicie a infraestrutura

```bash
# Inicie todos os serviços
docker-compose up --build

# Ou inicie apenas a infraestrutura
docker-compose up -d zookeeper kafka redis postgres-auth postgres-booking postgres-guest postgres-payment postgres-notification prometheus jaeger
```

### 4. Execute as migrations

```bash
# Para cada serviço, execute as migrations
cd auth-service && npm run prisma:migrate
cd booking-service && npm run prisma:migrate
cd guest-service && npm run prisma:migrate
cd payment-service && npm run prisma:migrate
cd notification-service && npm run prisma:migrate
cd hotel-management-service && npm run prisma:migrate
cd consumption-service && npm run prisma:migrate
cd communication-service && npm run prisma:migrate
```

### 5. Popule dados iniciais

```bash
# Execute os seeds
cd auth-service && npm run prisma:seed
cd guest-service && npm run prisma:seed
cd hotel-management-service && npm run prisma:seed
cd consumption-service && npm run prisma:seed
```

## 🏃‍♂️ Executando em Desenvolvimento

### Opção 1: Docker Compose (Recomendado)

```bash
# Inicie todos os serviços
docker-compose up --build

# Para ver logs específicos
docker-compose logs -f auth-service
docker-compose logs -f gateway
```

### Opção 2: Desenvolvimento Local

```bash
# 1. Inicie a infraestrutura
docker-compose up -d zookeeper kafka redis postgres-auth postgres-booking postgres-guest postgres-payment postgres-notification prometheus jaeger

# 2. Instale dependências de cada serviço
cd auth-service && npm install
cd booking-service && npm install
cd guest-service && npm install
cd payment-service && npm install
cd notification-service && npm install
cd hotel-management-service && npm install
cd consumption-service && npm install
cd communication-service && npm install
cd gateway && npm install
cd frontend && npm install

# 3. Execute as migrations
cd auth-service && npm run prisma:migrate && npm run prisma:seed
cd guest-service && npm run prisma:migrate && npm run prisma:seed
cd hotel-management-service && npm run prisma:migrate && npm run prisma:seed
cd consumption-service && npm run prisma:migrate && npm run prisma:seed

# 4. Inicie os serviços (em terminais separados)
cd auth-service && npm run start:dev
cd gateway && npm run start:dev
cd booking-service && npm run start:dev
cd guest-service && npm run start:dev
cd payment-service && npm run start:dev
cd notification-service && npm run start:dev
cd hotel-management-service && npm run start:dev
cd consumption-service && npm run start:dev
cd communication-service && npm run start:dev
cd frontend && npm run dev
```

## 📊 Monitoramento e Observabilidade

### URLs de Acesso

- **Frontend**: http://localhost:3001
- **API Gateway**: http://localhost:3000
- **Swagger Docs**: http://localhost:3000/api/docs
- **Health Check**: http://localhost:3000/health
- **Métricas**: http://localhost:3000/metrics
- **Jaeger UI**: http://localhost:16686
- **Prometheus**: http://localhost:9090
- **Grafana**: http://localhost:3000 (admin/admin)

### Usuários Padrão

Após executar o seed, os seguintes usuários estarão disponíveis:

- **Admin**: `admin@hotel.com` / `admin123`
- **Manager**: `manager@hotel.com` / `manager123`
- **User**: `user@hotel.com` / `user123`

## 🔧 Serviços

### Auth Service (Port 4001)

- **Autenticação JWT** com refresh tokens
- **Gerenciamento de usuários** e perfis
- **Controle de acesso** baseado em roles (RBAC)
- **Validação de tokens** e middleware de autenticação
- **Observabilidade** completa com logs, métricas e tracing

### Booking Service (Port 4002)

- **Gestão completa de reservas** (CRUD)
- **Check-in/Check-out** automatizado
- **Eventos Kafka** para comunicação assíncrona
- **WebSocket** para atualizações em tempo real
- **Validação de disponibilidade** de quartos
- **Integração** com outros serviços via eventos

### Guest Service (Port 4003)

- **Cadastro completo de hóspedes** com validações
- **Histórico de estadias** e relacionamentos
- **Documentos e validações** (CPF, RG, Passaporte)
- **Upload de arquivos** (documentos, fotos)
- **Geração de QR Codes** para identificação
- **Processamento de imagens** com Sharp

### Payment Service (Port 4004)

- **Processamento de pagamentos** com múltiplos gateways
- **Integração Stripe** e Mercado Pago
- **Reconciliação financeira** automática
- **Webhooks** para confirmação de pagamentos
- **Estornos** e cancelamentos
- **Relatórios financeiros** detalhados

### Notification Service (Port 4005)

- **Envio de e-mails** com templates personalizados
- **Notificações push** para mobile
- **SMS** via integração externa
- **Templates dinâmicos** com variáveis
- **Fila de mensagens** com retry automático
- **Integração MailerSend** para delivery

### Hotel Management Service (Port 4006)

- **Gestão de usuários** do portal hoteleiro
- **Multi-tenant** para redes hoteleiras
- **Controle de permissões** granular
- **Gestão de hotéis** e suas configurações
- **Auditoria** de ações dos usuários
- **Relatórios** de uso e performance

### Consumption Service (Port 4007)

- **Gestão de consumos** dos hóspedes
- **Categorias de produtos** e serviços
- **Controle de estoque** e preços
- **Relatórios de vendas** por período
- **Integração** com sistema de pagamentos
- **Dashboard** de métricas de consumo

### Communication Service (Port 4008)

- **Sistema de tickets** para comunicação
- **Chat em tempo real** entre hóspede e hotel
- **Integração WhatsApp** para suporte
- **Templates de mensagens** automáticas
- **Histórico de conversas** completo
- **Notificações** de novas mensagens

### API Gateway (Port 3000)

- **Roteamento inteligente** de requisições
- **Autenticação centralizada** com JWT
- **Load balancing** entre instâncias
- **Rate limiting** por usuário/IP
- **Circuit breaker** para resiliência
- **Swagger unificado** para documentação
- **Health checks** agregados

## 📊 Observabilidade

### Logging Estruturado

Todos os serviços implementam logging estruturado com Pino:

```typescript
// Exemplo de log estruturado
this.loggerService.logBusinessEvent(
  "user_registered",
  {
    userId: user.id,
    email: user.email,
    roles: user.roles,
  },
  "AuthService",
  requestId
);
```

### Métricas Prometheus

Métricas coletadas automaticamente:

- **HTTP Requests**: Taxa, duração, erros
- **Business Events**: Eventos de negócio
- **Security Events**: Eventos de segurança
- **Database Connections**: Conexões ativas
- **Kafka Messages**: Mensagens processadas

### Tracing Distribuído

Tracing automático com OpenTelemetry:

- **Request Tracing**: Rastreamento de requisições HTTP
- **Database Operations**: Operações de banco de dados
- **Kafka Operations**: Produção e consumo de mensagens
- **Business Operations**: Operações de negócio

### Dashboards

- **Grafana**: http://localhost:3000 (admin/admin)
- **Prometheus**: http://localhost:9090
- **Jaeger**: http://localhost:16686

### Dashboards Disponíveis

- **Microservices Overview**: Visão geral de todos os serviços
- **HTTP Metrics**: Métricas de requisições HTTP
- **Business Metrics**: Eventos de negócio e KPIs
- **Error Tracking**: Rastreamento de erros e exceções
- **Performance**: Latência e throughput dos serviços
- **Database**: Métricas de conexão e performance do banco
- **Kafka**: Métricas de produção e consumo de mensagens

### Health Checks

Cada serviço expõe endpoints de health:

- `/health` - Status completo do serviço
- `/health/ready` - Readiness probe
- `/health/live` - Liveness probe
- `/metrics` - Métricas Prometheus

## 🧪 Testes

```bash
# Testes unitários
npm run test

# Testes E2E
npm run test:e2e

# Cobertura de testes
npm run test:cov
```

## 📈 Métricas e Logs

### Métricas Prometheus

- Contadores de requisições HTTP
- Duração de requisições
- Status de saúde dos serviços
- Erros de proxy

### Traces Jaeger

- Traces distribuídos entre serviços
- Performance monitoring
- Error tracking

### Logs Estruturados

- Formato JSON
- Contexto de request/trace
- Níveis de log configuráveis

## 🚀 Deploy em Produção

### 1. Build das imagens

```bash
docker-compose -f docker-compose.prod.yml build
```

### 2. Deploy

```bash
docker-compose -f docker-compose.prod.yml up -d
```

### 3. Verificação

```bash
# Verificar saúde dos serviços
curl http://localhost:3000/health

# Verificar métricas
curl http://localhost:3000/metrics
```

## ⚡ Performance e Escalabilidade

### Configurações Recomendadas

#### Desenvolvimento

- **CPU**: 4 cores
- **RAM**: 8GB
- **Disk**: 50GB SSD

#### Produção

- **CPU**: 8+ cores
- **RAM**: 16GB+
- **Disk**: 100GB+ SSD
- **Load Balancer**: Nginx ou HAProxy

### Otimizações

#### 1. Database

```bash
# Configurações PostgreSQL otimizadas
shared_buffers = 256MB
effective_cache_size = 1GB
work_mem = 4MB
maintenance_work_mem = 64MB
```

#### 2. Redis

```bash
# Configurações Redis otimizadas
maxmemory 512mb
maxmemory-policy allkeys-lru
```

#### 3. Kafka

```bash
# Configurações Kafka otimizadas
num.network.threads = 8
num.io.threads = 16
socket.send.buffer.bytes = 102400
socket.receive.buffer.bytes = 102400
```

### Monitoramento de Performance

#### Métricas Importantes

- **Latência P95**: < 200ms
- **Throughput**: > 1000 req/s
- **Error Rate**: < 0.1%
- **CPU Usage**: < 70%
- **Memory Usage**: < 80%

#### Alertas Configurados

- **High Error Rate**: > 1%
- **High Latency**: P95 > 500ms
- **Low Disk Space**: < 20%
- **High Memory Usage**: > 90%

### Escalabilidade Horizontal

#### 1. Load Balancing

```yaml
# Exemplo com Nginx
upstream api_gateway {
server gateway-1:3000;
server gateway-2:3000;
server gateway-3:3000;
}
```

#### 2. Database Sharding

- **Auth Service**: Shard por região
- **Booking Service**: Shard por hotel
- **Guest Service**: Shard por hotel

#### 3. Cache Strategy

- **Redis Cluster**: Para cache distribuído
- **CDN**: Para assets estáticos
- **Application Cache**: Para dados frequentes

## 🔒 Segurança

- **JWT Tokens**: Autenticação segura
- **HTTPS**: Comunicação criptografada
- **CORS**: Configuração de origem
- **Rate Limiting**: Proteção contra abuso
- **Input Validation**: Validação de entrada
- **SQL Injection**: Proteção via Prisma

## 🎯 Frontend

### Tecnologias

- **Next.js 14** com App Router
- **TypeScript** para type safety
- **Tailwind CSS** para styling
- **Zustand** para state management
- **React Query** para data fetching
- **Axios** para requisições HTTP

### Páginas Implementadas

- **Dashboard** - Visão geral do sistema
- **Reservas** - Gestão completa de reservas
- **Hóspedes** - Cadastro e gestão de hóspedes
- **Usuários** - Gestão de usuários do sistema
- **Consumos** - Controle de consumos dos hóspedes
- **Comunicação** - Sistema de tickets e chat
- **Relatórios Financeiros** - Dashboards e métricas
- **Check-in Manual** - Processo de check-in

### Funcionalidades

- **Autenticação** com JWT e refresh tokens
- **Filtros avançados** em todas as listagens
- **Paginação** com navegação intuitiva
- **Modais responsivos** para ações
- **Estados de loading** e tratamento de erros
- **Design system** consistente
- **Integração completa** com microsserviços

## 📚 Documentação

- [Auth Service](./auth-service/README.md)
- [Booking Service](./booking-service/README.md)
- [Guest Service](./guest-service/README.md)
- [Payment Service](./payment-service/README.md)
- [Notification Service](./notification-service/README.md)
- [Hotel Management Service](./hotel-management-service/README.md)
- [Consumption Service](./consumption-service/README.md)
- [Communication Service](./communication-service/README.md)
- [API Gateway](./gateway/README.md)
- [Frontend](./frontend/README.md)

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📝 Licença

Este projeto é privado e pertence ao Hotel Portal.

## 🔧 Troubleshooting

### Problemas Comuns

#### 1. Erro de Conexão com Banco de Dados

```bash
# Verifique se o PostgreSQL está rodando
docker-compose ps postgres-auth

# Verifique os logs
docker-compose logs postgres-auth

# Reinicie o serviço
docker-compose restart postgres-auth
```

#### 2. Kafka não está funcionando

```bash
# Verifique se o Zookeeper está rodando
docker-compose ps zookeeper

# Verifique os logs do Kafka
docker-compose logs kafka

# Reinicie o Kafka
docker-compose restart kafka zookeeper
```

#### 3. Erro de CORS no Frontend

```bash
# Verifique se o API Gateway está rodando
curl http://localhost:3000/health

# Verifique as configurações de CORS no gateway
```

#### 4. Problemas de Permissão

```bash
# Verifique as permissões dos arquivos
chmod +x infra/scripts/*.sh

# Verifique se o Docker tem permissões
sudo usermod -aG docker $USER
```

### Logs Úteis

```bash
# Logs de todos os serviços
docker-compose logs -f

# Logs de um serviço específico
docker-compose logs -f auth-service

# Logs com timestamp
docker-compose logs -f --timestamps

# Últimas 100 linhas
docker-compose logs --tail=100 auth-service
```

### Comandos de Diagnóstico

```bash
# Verificar saúde dos serviços
curl http://localhost:3000/health

# Verificar métricas
curl http://localhost:3000/metrics

# Verificar conectividade Kafka
docker-compose exec kafka kafka-topics --list --bootstrap-server localhost:9092

# Verificar conectividade Redis
docker-compose exec redis redis-cli ping

# Verificar conectividade PostgreSQL
docker-compose exec postgres-auth psql -U postgres -d hotel_portal_auth -c "SELECT 1;"
```

## 🆘 Suporte

Para suporte, entre em contato com a equipe de desenvolvimento.

### Informações para Suporte

Ao reportar problemas, inclua:

1. **Versão do Docker**: `docker --version`
2. **Logs do serviço**: `docker-compose logs [service-name]`
3. **Status dos containers**: `docker-compose ps`
4. **Configuração de ambiente**: (sem senhas)
5. **Passos para reproduzir** o problema

---

**Desenvolvido com ❤️ pela equipe CheckIn Express**
