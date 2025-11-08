# 📚 Índice de Documentação - Hotel Portal Microservices

## 🎯 **Visão Geral**

Este é o **ÚNICO** projeto de microserviços do CheckIn Express. Toda a implementação, configuração e documentação está contida nesta pasta.

---

## 📁 **Estrutura do Projeto**

```
hotel-portal-microservices/
├── frontend/                    # Interface do usuário (Next.js)
├── gateway/                     # API Gateway (NestJS)
├── auth-service/                # Autenticação e autorização
├── booking-service/             # Reservas e check-in/out
├── guest-service/               # Gestão de hóspedes
├── hotel-management-service/    # Gestão de hotéis e usuários
├── payment-service/             # Pagamentos
├── notification-service/        # Notificações
├── communication-service/       # Chat e comunicação
├── consumption-service/         # Consumos do hóspede
├── financial-service/           # Gestão financeira
└── superadmin-service/          # Super administrador
```

---

## 📖 **Documentação Principal**

### **Setup e Configuração**
- 📘 [QUICK_START.md](./QUICK_START.md) - Início rápido
- 📘 [README.md](./README.md) - Visão geral do projeto
- 📘 [DOCKER_SETUP.md](./DOCKER_SETUP.md) - Configuração com Docker

### **Módulos Implementados**
- ✅ [MANUAL_CHECKIN_COMPLETE.md](./MANUAL_CHECKIN_COMPLETE.md) - Check-in/Check-out Manual
- ✅ [FINANCIAL_SERVICE_SETUP.md](./FINANCIAL_SERVICE_SETUP.md) - Serviço Financeiro
- ✅ [EMAIL_SETUP_GUIDE.md](./EMAIL_SETUP_GUIDE.md) - Configuração de Email

---

## 📂 **Documentação do Frontend**

**Localização**: `frontend/docs/`

### **Módulos e Funcionalidades**
1. **[AZURE_SETUP.md](./frontend/AZURE_SETUP.md)**
   - Configuração Azure Face API
   - Como obter credenciais
   - Custos e limites
   - Testes

2. **[FACE_RECOGNITION_MODULE.md](./frontend/docs/FACE_RECOGNITION_MODULE.md)**
   - Arquitetura do reconhecimento facial
   - Integração com Azure
   - API e componentes
   - Monitoramento

3. **[MANUAL_CHECKIN_SYSTEM.md](./frontend/docs/MANUAL_CHECKIN_SYSTEM.md)**
   - Sistema de check-in manual
   - Fluxo completo
   - QR Code scanning
   - Impressão de cartões

4. **[CHAT_SYSTEM.md](./frontend/docs/CHAT_SYSTEM.md)**
   - Sistema de chat em tempo real
   - WebSocket integration
   - Componentes e hooks
   - Estatísticas

5. **[OCR_SYSTEM.md](./frontend/docs/OCR_SYSTEM.md)**
   - Reconhecimento de documentos
   - Validação de dados
   - Azure OCR integration

### **Guias Técnicos**
- 📘 [README.md](./frontend/README.md) - Visão geral do frontend
- 📘 [TROUBLESHOOTING.md](./frontend/TROUBLESHOOTING.md) - Solução de problemas
- 📘 [PASSWORD_RESET_GUIDE.md](./frontend/PASSWORD_RESET_GUIDE.md) - Reset de senha

---

## 📂 **Documentação dos Microserviços**

### **Gateway**
**Localização**: `gateway/README.md`
- Roteamento de requisições
- Autenticação JWT
- Load balancing
- Health checks

### **Auth Service**
**Localização**: `auth-service/README.md`
- Sistema de autenticação
- JWT tokens
- Refresh tokens
- Permissões e roles

### **Booking Service**
**Localização**: `booking-service/README.md`
- Gestão de reservas
- Check-in/Check-out
- API de totem
- Validações
- **Documentação Adicional**:
  - `docs/api-documentation.md` - Endpoints detalhados
  - `docs/integration-examples.md` - Exemplos de integração

### **Hotel Management Service**
**Localização**: `hotel-management-service/README.md`
- Gestão de hotéis
- Gestão de usuários
- Roles e permissões
- Quartos

### **Payment Service**
**Localização**: `payment-service/README.md`
- Processamento de pagamentos
- Stripe integration
- PagSeguro integration
- PIX

### **Notification Service**
**Localização**: `notification-service/README.md`
- Envio de emails
- Notificações push
- SMS
- Templates

### **Communication Service**
**Localização**: `communication-service/README.md`
- Chat em tempo real
- WebSocket
- Mensagens
- Conversas

### **Consumption Service**
**Localização**: `consumption-service/README.md`
- Registro de consumos
- Frigobar
- Room service
- Relatórios

### **Financial Service**
**Localização**: `financial-service/README.md`
- Gestão financeira
- Faturamento
- Reconciliação
- Relatórios

### **Guest Service**
**Localização**: `guest-service/README.md`
- Cadastro de hóspedes
- Documentos
- Validações LGPD

### **Superadmin Service**
**Localização**: `superadmin-service/README.md`
- Gestão de super admin
- Configurações globais
- Monitoramento

---

## 🛠️ **Scripts e Ferramentas**

### **Scripts de Setup**
- `start-all-services.ps1` - Inicia todos os microserviços (Windows)
- `start-microservices.sh` - Inicia todos os microserviços (Linux/Mac)
- `setup-databases.ps1` - Configura bancos de dados
- `run-migrations.ps1` - Executa migrations

### **Scripts de Frontend**
- `frontend/setup-face-recognition.ps1` - Setup reconhecimento facial (Windows)
- `frontend/setup-face-recognition.sh` - Setup reconhecimento facial (Linux/Mac)
- `frontend/test-face-api.js` - Teste Azure Face API

### **Scripts de Teste**
- `test-superadmin.js` - Teste do superadmin
- `frontend/test-auth.js` - Teste de autenticação
- `frontend/test-backend.js` - Teste de conexão com backend

---

## 🔧 **Configuração**

### **Variáveis de Ambiente**

Cada serviço possui seu próprio `.env`:

#### **Frontend** (`frontend/.env.local`)
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api/v1
NEXT_PUBLIC_AZURE_FACE_ENDPOINT=...
NEXT_PUBLIC_AZURE_FACE_KEY=...
```

#### **Gateway** (`gateway/.env`)
```env
PORT=3000
AUTH_SERVICE_URL=http://localhost:4001
BOOKING_SERVICE_URL=http://localhost:4002
JWT_SECRET=...
```

#### **Cada Microserviço** (`{service}/.env`)
```env
PORT=400X
DATABASE_URL=postgresql://...
JWT_SECRET=...
```

---

## 🚀 **Como Iniciar o Projeto**

### **1. Primeira Vez**

```bash
# 1. Clonar repositório
cd hotel-portal-microservices

# 2. Configurar bancos de dados
.\setup-databases.ps1

# 3. Executar migrations
.\run-migrations.ps1

# 4. Configurar Azure Face API
cd frontend
.\setup-face-recognition.ps1

# 5. Voltar para raiz
cd ..

# 6. Iniciar todos os serviços
.\start-all-services.ps1
```

### **2. Uso Diário**

```bash
# Apenas iniciar os serviços
.\start-all-services.ps1
```

---

## 📊 **Portas dos Serviços**

| Serviço | Porta | URL |
|---------|-------|-----|
| Gateway | 3000 | http://localhost:3000 |
| Frontend | 3001 | http://localhost:3001 |
| Auth Service | 4001 | http://localhost:4001 |
| Booking Service | 4002 | http://localhost:4002 |
| Guest Service | 4003 | http://localhost:4003 |
| Payment Service | 4004 | http://localhost:4004 |
| Notification Service | 4005 | http://localhost:4005 |
| Hotel Management | 4006 | http://localhost:4006 |
| Consumption Service | 4007 | http://localhost:4007 |
| Communication Service | 4008 | http://localhost:4008 |
| Financial Service | 4009 | http://localhost:4009 |
| Superadmin Service | 4010 | http://localhost:4010 |

---

## 🧪 **Testes**

### **Testes Automatizados**
```bash
# Cada serviço
cd {service}
npm test

# Frontend
cd frontend
npm test
```

### **Testes Manuais**
- **Health Checks**: http://localhost:3000/health
- **Swagger Docs**: http://localhost:3000/api/docs
- **Frontend**: http://localhost:3001

---

## 🐛 **Troubleshooting**

Consulte:
- `frontend/TROUBLESHOOTING.md` - Problemas do frontend
- Logs de cada serviço no terminal
- Health checks: `/health` em cada serviço

---

## 📝 **Contribuição**

### **Padrões de Código**
- TypeScript para todo código
- ESLint configurado
- Prettier para formatação
- Convenção de commits

### **Arquitetura**
- Microserviços independentes
- API Gateway para roteamento
- Event-driven com Kafka
- Cache com Redis

---

## 🔐 **Segurança**

- JWT para autenticação
- HTTPS em produção
- Variáveis de ambiente para segredos
- Validação de entrada
- Rate limiting
- CORS configurado

---

## 📞 **Suporte**

Para dúvidas ou problemas:
1. Consulte a documentação específica do módulo
2. Verifique os logs do serviço
3. Execute os scripts de teste
4. Verifique o TROUBLESHOOTING.md

---

## ✅ **Checklist de Implementação**

- ✅ Gateway configurado
- ✅ Autenticação JWT
- ✅ Todos os microserviços rodando
- ✅ Frontend funcional
- ✅ Check-in/Check-out manual
- ✅ Reconhecimento facial (Azure)
- ✅ QR Code scanning
- ✅ Chat em tempo real
- ✅ Sistema de notificações
- ✅ Gestão financeira
- ✅ Documentação completa

---

**🎉 Projeto Completo e Documentado!**

Última atualização: 2025-10-16






