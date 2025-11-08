# CheckIn Express - Sistema Integrado

Sistema completo de check-in/check-out para hotéis com dois módulos principais:
- **Hotel Portal (Web)**: Portal de gerenciamento para funcionários do hotel
- **Totem Kiosk (Android)**: Aplicativo de autoatendimento para hóspedes

## 📋 Arquitetura

### Módulo Web (hotel-portal-microservices)
Microserviços para gerenciamento hoteleiro:
- **Gateway** (3000): API Gateway principal
- **Auth Service** (4001): Autenticação e autorização
- **Booking Service** (4002): Gestão de reservas
- **Guest Service** (4003): Gestão de hóspedes
- **Financial Service** (4004): Gestão financeira
- **Notification Service** (4005): Envio de notificações
- **Hotel Management** (4006): Gestão de hotéis
- **Consumption Service** (4007): Gestão de consumos
- **Communication Service** (4008): Comunicação interna
- **Frontend** (3001): Interface web Next.js

### Módulo Totem (CheckInExpress/totem-microservices)
Microserviços para o kiosk de autoatendimento:
- **Session Service** (5001): Gerenciamento de sessões
- **Validation Service** (5002): Validação de QR codes e dados
- **Facial Service** (5003): Reconhecimento facial (Azure Face API)
- **Notification Service** (5004): Notificações do totem
- **WebSocket Service** (5005): Comunicação em tempo real
- **API Gateway Kong** (8000): Gateway do totem

### Infraestrutura Compartilhada
- **PostgreSQL**: 11 databases (8 web + 3 totem)
- **Redis** (6379): Cache compartilhado
- **RabbitMQ** (5672, 15672): Message broker para totem
- **Kafka** (9092): Event streaming para web
- **Prometheus** (9090): Métricas
- **Grafana** (3002): Visualização de métricas
- **Jaeger** (16686): Distributed tracing

## 🚀 Quick Start

### Pré-requisitos
- Docker Desktop instalado e rodando
- Node.js 18+ (para executar migrations localmente)
- Windows PowerShell
- Mínimo 8GB RAM disponível
- 20GB espaço em disco

### Instalação Inicial

1. **Clone o repositório** (já feito)

2. **Execute o setup completo**:
```powershell
.\setup-integrated-system.ps1
```

Este script irá:
- ✅ Verificar Docker
- ✅ Criar rede Docker
- ✅ Subir bancos de dados e infraestrutura
- ✅ Executar migrations do módulo web
- ✅ Executar migrations do módulo totem
- ✅ Iniciar todos os microserviços
- ✅ Verificar status dos containers

⏱️ **Tempo estimado**: 5-10 minutos (primeira vez)

### Uso Diário

**Iniciar o sistema**:
```powershell
.\start-integrated-system.ps1
```

**Ver logs**:
```powershell
# Todos os serviços
.\logs-integrated-system.ps1

# Serviço específico
.\logs-integrated-system.ps1 -Service gateway
.\logs-integrated-system.ps1 -Service totem-session-service
```

**Parar o sistema**:
```powershell
.\stop-integrated-system.ps1
```

## 🔧 Configuração

### Variáveis de Ambiente

Os arquivos `.env` já foram criados para todos os serviços. **Importante configurar**:

1. **Azure Face API** (Reconhecimento Facial):
   ```
   CheckInExpress/totem-microservices/facial-service/.env
   ```
   Atualize:
   - `AZURE_FACE_SUBSCRIPTION_KEY`
   - `AZURE_FACE_ENDPOINT`

2. **MailerSend** (Notificações por Email):
   ```
   docker-compose.integrated.yml
   ```
   Procure por `MAILER_SEND_API_KEY` e atualize

### Bancos de Dados

#### Módulo Web
| Serviço | Database | Porta | User | Password |
|---------|----------|-------|------|----------|
| Auth | auth_db | 5432 | auth_user | auth_password |
| Booking | booking_db | 5433 | booking_user | booking_password |
| Guest | guest_db | 5434 | guest_user | guest_password |
| Financial | financial_db | 5435 | financial_user | financial_password |
| Notification | notification_db | 5436 | notification_user | notification_password |
| Hotel Mgmt | hotel_management_db | 5437 | hotel_management_user | hotel_management_password |
| Communication | communication_db | 5438 | communication_user | communication_password |
| Consumption | consumption_db | 5439 | consumption_user | consumption_password |

#### Módulo Totem
| Serviço | Database | Porta | User | Password |
|---------|----------|-------|------|----------|
| Session | sessions_db | 5440 | postgres | postgres123 |
| Validation | validations_db | 5441 | postgres | postgres123 |
| Facial | facial_db | 5442 | postgres | postgres123 |

### Integração Entre Módulos

Os serviços do Totem podem acessar os serviços Web através das seguintes URLs (dentro do Docker):

- Web Gateway: `http://gateway:3000`
- Auth Service: `http://auth-service:4001`
- Booking Service: `http://booking-service:4002`
- Guest Service: `http://guest-service:4003`

Essas URLs já estão configuradas nas variáveis de ambiente do docker-compose.

## 📊 Monitoramento

### Grafana (Dashboards)
- URL: http://localhost:3002
- User: `admin`
- Password: `admin`

### Prometheus (Métricas)
- URL: http://localhost:9090

### Jaeger (Tracing)
- URL: http://localhost:16686

### RabbitMQ Management
- URL: http://localhost:15672
- User: `admin`
- Password: `admin123`

### Kong Admin
- URL: http://localhost:8001

## 🔍 Troubleshooting

### Container não inicia
```powershell
# Ver logs do container
docker logs [container-name]

# Exemplo
docker logs totem-session-service
```

### Erro de conexão com banco de dados
```powershell
# Verificar se o banco está healthy
docker ps

# Reiniciar banco específico
docker-compose -f docker-compose.integrated.yml restart postgres-sessions
```

### Porta já em uso
```powershell
# Verificar o que está usando a porta
netstat -ano | findstr :3000

# Parar processo (substitua PID)
taskkill /PID [PID] /F
```

### Limpar tudo e recomeçar
```powershell
# ⚠️ ISTO APAGA TODOS OS DADOS
docker-compose -f docker-compose.integrated.yml down -v
docker system prune -a

# Depois execute o setup novamente
.\setup-integrated-system.ps1
```

## 📝 Comandos Úteis

### Docker Compose
```powershell
# Ver status de todos os containers
docker-compose -f docker-compose.integrated.yml ps

# Reiniciar serviço específico
docker-compose -f docker-compose.integrated.yml restart gateway

# Rebuild e restart de um serviço
docker-compose -f docker-compose.integrated.yml up -d --build gateway

# Ver logs em tempo real
docker-compose -f docker-compose.integrated.yml logs -f

# Executar comando dentro de um container
docker-compose -f docker-compose.integrated.yml exec gateway sh
```

### Migrations
```powershell
# Criar nova migration (dentro do serviço)
cd hotel-portal-microservices/auth-service
npx prisma migrate dev --name add_new_field

# Aplicar migrations
npx prisma migrate deploy

# Ver status das migrations
npx prisma migrate status
```

### Database
```powershell
# Conectar ao PostgreSQL
docker exec -it postgres-auth psql -U auth_user -d auth_db

# Backup de um database
docker exec postgres-auth pg_dump -U auth_user auth_db > backup.sql

# Restore de um database
docker exec -i postgres-auth psql -U auth_user auth_db < backup.sql
```

## 🔐 Segurança

### Em Produção, MUDE:
1. Todas as senhas dos bancos de dados
2. `JWT_SECRET` em todos os serviços
3. Senhas do Redis e RabbitMQ
4. Credenciais do Grafana
5. Use HTTPS/TLS

### Recomendações:
- Use secrets management (Docker Secrets, Vault)
- Ative firewalls e restrinja acessos
- Configure rate limiting
- Implemente log aggregation
- Configure backups automáticos

## 📚 Documentação Adicional

### APIs
- Web Gateway: http://localhost:3000/api/docs (Swagger)
- Totem Services: Cada serviço expõe `/api/docs`

### Arquitetura
Consulte os arquivos:
- `hotel-portal-microservices/README.md`
- `CheckInExpress/totem-microservices/README.md`

## 🤝 Integração Frontend-Backend

### Web Frontend (Next.js)
- Conecta ao Gateway Web em `http://localhost:3000`
- Autenticação via JWT
- WebSocket para notificações em tempo real

### Totem Frontend (React Native)
- Conecta aos serviços totem via Kong Gateway `http://localhost:8000`
- Suporta reconhecimento facial
- WebSocket para updates em tempo real

## 📞 Suporte

Para problemas ou dúvidas:
1. Verifique os logs: `.\logs-integrated-system.ps1 -Service [nome-do-servico]`
2. Consulte a documentação dos serviços individuais
3. Verifique o status dos containers: `docker-compose -f docker-compose.integrated.yml ps`

---

**Desenvolvido com ❤️ para CheckIn Express**


