# 🚀 CheckIn Express - Guia de Início Rápido

## 📋 Visão Geral

Sistema completo de check-in automatizado com:
- **Portal Web**: Gestão de hotéis, reservas, hóspedes, financeiro
- **Totem Module**: Check-in automatizado com reconhecimento facial
- **Facial Recognition**: Serviço Python com InsightFace

## 🐳 Opção 1: Docker (Recomendado)

### Pré-requisitos
- Docker Desktop instalado e rodando
- 8GB RAM disponível
- 10GB espaço em disco

### Iniciar Sistema Completo

```powershell
# 1. Iniciar todos os serviços
.\iniciar-docker.ps1

# 2. Aguardar 2-3 minutos para todos os serviços iniciarem

# 3. Acessar:
# - Portal Web: http://localhost:3001
# - Gateway API: http://localhost:3000
# - Totem API: http://localhost:5001
```

### Comandos Úteis

```powershell
# Ver logs de um serviço
.\ver-logs-docker.ps1 -Service totem-session-service

# Parar tudo
.\parar-docker.ps1

# Ver status
docker-compose ps
```

## 💻 Opção 2: Desenvolvimento Local (Manual)

### 1️⃣ Iniciar Bancos de Dados

```powershell
# Apenas bancos de dados
docker-compose up -d postgres-auth postgres-booking postgres-guest `
  postgres-financial postgres-notification postgres-hotel-management `
  postgres-communication postgres-consumption postgres-sessions `
  postgres-validations postgres-facial redis kafka zookeeper rabbitmq
```

### 2️⃣ Iniciar Serviços Web (Portal)

```powershell
cd hotel-portal-microservices

# Instalar dependências (primeira vez)
npm install

# Rodar migrations
.\setup-working-databases.ps1

# Iniciar serviços
.\start-all-services.ps1
```

### 3️⃣ Iniciar Serviços Totem

```powershell
cd CheckInExpress/totem-microservices

# Instalar dependências (primeira vez)
npm install

# Session Service (porta 5001)
cd session-service
npm run start:dev

# Em outro terminal - Validation Service (porta 5002)
cd validation-service
npm run start:dev

# Em outro terminal - Facial Service (porta 5003)
cd facial-service
npm run start:dev
```

### 4️⃣ Iniciar Facial Validation Python

```powershell
cd facial-validation-service

# Criar ambiente virtual (primeira vez)
python -m venv .venv

# Ativar ambiente
.\.venv\Scripts\Activate.ps1

# Instalar dependências (primeira vez)
pip install -r requirements.txt

# Iniciar serviço
python -m app.main
```

### 5️⃣ Iniciar Frontend Totem (React Native)

```powershell
cd CheckInExpress/totem-microservices/totem-frontend

# Instalar dependências (primeira vez)
npm install

# Modo desenvolvimento (Expo Go)
npx expo start

# Ou build nativo Android
npx expo run:android
```

## 📱 Testar no Tablet/Dispositivo

### Configurar Depuração USB

1. **Ativar Modo Desenvolvedor no Tablet**:
   - Configurações → Sobre o tablet
   - Toque 7x em "Número da compilação"
   
2. **Ativar Depuração USB**:
   - Configurações → Opções do desenvolvedor
   - Ativar "Depuração USB"

3. **Conectar via USB e Verificar**:
   ```powershell
   adb devices
   ```

4. **Executar App**:
   ```powershell
   cd CheckInExpress/totem-microservices/totem-frontend
   npx expo run:android
   ```

## 🧪 Dados de Teste

### Hotel de Teste
```
Nome: Hotel CheckIn Express São Paulo
ID: 6f80d035-abbb-4edd-830b-dc4459e33673
CNPJ: 12.345.678/0001-90
```

### Hóspede de Teste
```
Nome: João Silva
CPF: 123.456.789-00 (ou 12345678900 sem formatação)
Email: joao.silva@email.com
Telefone: +55 11 98888-7777
```

### Reserva de Teste
```
Código: 1ff80213-8fb9-452b-8bcc-ed1163a3eef4
Check-in: Hoje
Check-out: +7 dias
Quarto: 101
Status: confirmed
```

### Credenciais de Admin
```
Email: admin@checkinexpress.com
Senha: Admin@123
```

## 🔍 Verificar se Tudo Está Funcionando

### 1. Bancos de Dados
```powershell
# Verificar se todos os bancos estão rodando
docker-compose ps | Select-String "postgres"
```

### 2. Serviços Web
```powershell
# Gateway
curl http://localhost:3000/health

# Auth Service
curl http://localhost:4001/api/v1/health

# Booking Service
curl http://localhost:4002/api/v1/health
```

### 3. Serviços Totem
```powershell
# Session Service
curl http://localhost:5001/api/v1/health

# Validation Service
curl http://localhost:5002/api/v1/health
```

### 4. Facial Recognition
```powershell
# Python Service
curl http://localhost:8000/health
```

## 🛠️ Estrutura de Portas

| Tipo | Serviço | Porta |
|------|---------|-------|
| **Web** | Gateway | 3000 |
| **Web** | Frontend | 3001 |
| **Web** | Auth | 4001 |
| **Web** | Booking | 4002 |
| **Web** | Guest | 4003 |
| **Web** | Financial | 4004 |
| **Web** | Notification | 4005 |
| **Web** | Hotel Management | 4006 |
| **Web** | Consumption | 4007 |
| **Web** | Communication | 4008 |
| **Totem** | Session | 5001 |
| **Totem** | Validation | 5002 |
| **Totem** | Facial | 5003 |
| **Totem** | Notification | 5004 |
| **Totem** | WebSocket | 5005 |
| **Totem** | Kong Gateway | 8000 |
| **Python** | Facial Recognition | 8000 |
| **DB** | PostgreSQL Auth | 5432 |
| **DB** | PostgreSQL Booking | 5433 |
| **DB** | PostgreSQL Guest | 5434 |
| **DB** | PostgreSQL Financial | 5435 |
| **DB** | PostgreSQL Notification | 5436 |
| **DB** | PostgreSQL Hotel | 5437 |
| **DB** | PostgreSQL Communication | 5438 |
| **DB** | PostgreSQL Consumption | 5439 |
| **DB** | PostgreSQL Sessions | 5440 |
| **DB** | PostgreSQL Validations | 5441 |
| **DB** | PostgreSQL Facial | 5442 |
| **Infra** | Redis | 6379 |
| **Infra** | RabbitMQ | 5672 |
| **Infra** | RabbitMQ Management | 15672 |
| **Infra** | Kafka | 9092 |

## ❓ Problemas Comuns

### "Port already in use"
```powershell
# Verificar o que está usando a porta
netstat -ano | findstr :5001

# Parar containers
docker-compose down
```

### "Docker não está rodando"
- Inicie o Docker Desktop
- Aguarde aparecer o ícone verde na bandeja

### "JAVA_HOME não configurado"
```powershell
# Executar como Administrador
.\configurar-java-home.ps1
```

### "Camera component could not be rendered"
- Solução: Usar `react-native-vision-camera` (já implementado)
- Build nativo necessário: `npx expo run:android`

### "Database connection refused"
```powershell
# Verificar se banco está rodando
docker-compose ps postgres-sessions

# Reiniciar banco
docker-compose restart postgres-sessions
```

## 📚 Documentação Adicional

- [README-DOCKER.md](README-DOCKER.md) - Guia completo do Docker
- [INSTALAR-ANDROID-SDK.md](CheckInExpress/totem-microservices/totem-frontend/INSTALAR-ANDROID-SDK.md) - Configurar Android SDK
- [BUILD-VISION-CAMERA.md](CheckInExpress/totem-microservices/totem-frontend/BUILD-VISION-CAMERA.md) - Build com Vision Camera
- [DOCUMENTATION_INDEX.md](hotel-portal-microservices/DOCUMENTATION_INDEX.md) - Documentação completa

## 🎯 Próximos Passos

1. ✅ Verificar que todos os serviços estão rodando
2. ✅ Acessar portal web e fazer login
3. ✅ Testar criação de reserva
4. ✅ Conectar tablet via USB
5. ✅ Testar check-in no totem
6. ✅ Testar reconhecimento facial

---

✨ **CheckIn Express** - Sistema de Check-in Automatizado com Reconhecimento Facial
