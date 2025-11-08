# 🔌 Mapeamento de Portas - CheckIn Express Integrado

## 🌐 Módulo Web (Hotel Portal)

### Frontend & Gateway
| Serviço | Porta | URL | Descrição |
|---------|-------|-----|-----------|
| Gateway API | 3000 | http://localhost:3000 | API Gateway principal |
| Frontend Web | 3001 | http://localhost:3001 | Interface web Next.js |
| Grafana | 3002 | http://localhost:3002 | Dashboards e métricas |

### Microserviços Backend (4xxx)
| Serviço | Porta | URL | Descrição |
|---------|-------|-----|-----------|
| Auth Service | 4001 | http://localhost:4001 | Autenticação e autorização |
| Booking Service | 4002 | http://localhost:4002 | Gestão de reservas |
| Guest Service | 4003 | http://localhost:4003 | Gestão de hóspedes |
| Financial Service | 4004 | http://localhost:4004 | Gestão financeira |
| Notification Service | 4005 | http://localhost:4005 | Notificações |
| Hotel Management | 4006 | http://localhost:4006 | Gestão de hotéis |
| Consumption Service | 4007 | http://localhost:4007 | Gestão de consumos |
| Communication Service | 4008 | http://localhost:4008 | Comunicação |

### Bancos de Dados Web (5432-5439)
| Database | Porta | Connection String |
|----------|-------|-------------------|
| auth_db | 5432 | postgresql://auth_user:auth_password@localhost:5432/auth_db |
| booking_db | 5433 | postgresql://booking_user:booking_password@localhost:5433/booking_db |
| guest_db | 5434 | postgresql://guest_user:guest_password@localhost:5434/guest_db |
| financial_db | 5435 | postgresql://financial_user:financial_password@localhost:5435/financial_db |
| notification_db | 5436 | postgresql://notification_user:notification_password@localhost:5436/notification_db |
| hotel_management_db | 5437 | postgresql://hotel_management_user:hotel_management_password@localhost:5437/hotel_management_db |
| communication_db | 5438 | postgresql://communication_user:communication_password@localhost:5438/communication_db |
| consumption_db | 5439 | postgresql://consumption_user:consumption_password@localhost:5439/consumption_db |

---

## 📱 Módulo Totem (Kiosk Android)

### Microserviços Totem (5xxx)
| Serviço | Porta | URL | Descrição |
|---------|-------|-----|-----------|
| Session Service | 5001 | http://localhost:5001 | Gestão de sessões do totem |
| Validation Service | 5002 | http://localhost:5002 | Validação de QR codes |
| Facial Service | 5003 | http://localhost:5003 | Reconhecimento facial |
| Notification Service | 5004 | http://localhost:5004 | Notificações do totem |
| WebSocket Service | 5005 | http://localhost:5005 | Comunicação em tempo real |

### API Gateway Totem
| Serviço | Porta | URL | Descrição |
|---------|-------|-----|-----------|
| Kong Gateway | 8000 | http://localhost:8000 | Gateway principal do totem |
| Kong Admin | 8001 | http://localhost:8001 | Administração do Kong |

### Bancos de Dados Totem (5440-5442)
| Database | Porta | Connection String |
|----------|-------|-------------------|
| sessions_db | 5440 | postgresql://postgres:postgres123@localhost:5440/sessions_db |
| validations_db | 5441 | postgresql://postgres:postgres123@localhost:5441/validations_db |
| facial_db | 5442 | postgresql://postgres:postgres123@localhost:5442/facial_db |

---

## 🔧 Infraestrutura Compartilhada

### Message Brokers & Cache
| Serviço | Porta(s) | URL | Descrição |
|---------|----------|-----|-----------|
| Redis | 6379 | redis://localhost:6379 | Cache compartilhado |
| RabbitMQ | 5672 | amqp://localhost:5672 | Message broker |
| RabbitMQ Management | 15672 | http://localhost:15672 | Admin RabbitMQ (admin/admin123) |
| Kafka | 9092 | localhost:9092 | Event streaming |
| Zookeeper | 2181 | localhost:2181 | Coordenação Kafka |

### Observabilidade
| Serviço | Porta(s) | URL | Descrição |
|---------|----------|-----|-----------|
| Prometheus | 9090 | http://localhost:9090 | Coleta de métricas |
| Grafana | 3002 | http://localhost:3002 | Visualização (admin/admin) |
| Jaeger | 16686, 14268 | http://localhost:16686 | Distributed tracing |

---

## 🔥 Resumo Rápido

### Portas Principais
```
3000 - Web Gateway
3001 - Web Frontend
8000 - Totem Gateway
5001-5005 - Totem Services
4001-4008 - Web Services
```

### Acessos Rápidos
```bash
# Web
http://localhost:3000  # API Web
http://localhost:3001  # Interface Web

# Totem
http://localhost:8000  # API Totem

# Monitoramento
http://localhost:3002  # Grafana (admin/admin)
http://localhost:9090  # Prometheus
http://localhost:16686 # Jaeger
http://localhost:15672 # RabbitMQ (admin/admin123)
```

### Como Testar Cada Serviço

#### Web Gateway
```bash
curl http://localhost:3000/health
```

#### Totem Session Service
```bash
curl http://localhost:5001/health
```

#### PostgreSQL (exemplo: auth_db)
```bash
docker exec -it postgres-auth psql -U auth_user -d auth_db
```

#### Redis
```bash
docker exec -it redis-shared redis-cli
AUTH redis123
PING
```

#### RabbitMQ
```bash
# Navegador
http://localhost:15672
User: admin
Pass: admin123
```

---

## ⚠️ Resolução de Conflitos

Se encontrar erro de "porta já em uso":

### Windows
```powershell
# Verificar o que está usando a porta
netstat -ano | findstr :3000

# Matar processo (substitua PID)
taskkill /PID [PID] /F
```

### Linux/Mac
```bash
# Verificar o que está usando a porta
lsof -i :3000

# Matar processo
kill -9 [PID]
```

---

**Última atualização**: 2025
**Sistema**: CheckIn Express Integrado v1.0


