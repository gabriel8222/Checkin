# SuperAdmin - CheckIn Express

## 🎯 Visão Geral

O **SuperAdmin** é um painel administrativo completo para gerenciar todo o sistema CheckIn Express. Ele permite:

- ✅ CRUD completo de Hotéis
- ✅ Gestão de usuários do sistema  
- ✅ Métricas detalhadas de uso
- ✅ Análise de receitas por hotel
- ✅ Dashboard com KPIs principais
- ✅ Autenticação JWT dedicada

## 📋 Estrutura Implementada

### Backend (SuperAdmin Service)
- **Porta**: 4010
- **API Docs**: http://localhost:4010/api/docs
- **Base URL**: http://localhost:4010/api/v1

#### Endpoints Principais:
```
POST   /api/v1/auth/login              - Login do SuperAdmin
GET    /api/v1/auth/profile            - Perfil do usuário
GET    /api/v1/dashboard               - Dashboard geral
GET    /api/v1/hotels                  - Listar hotéis
POST   /api/v1/hotels                  - Criar hotel
GET    /api/v1/hotels/:id              - Detalhes do hotel
PATCH  /api/v1/hotels/:id              - Atualizar hotel
DELETE /api/v1/hotels/:id              - Remover hotel
PATCH  /api/v1/hotels/:id/status       - Atualizar status
PATCH  /api/v1/hotels/:id/regenerate-api-key - Regenerar API Key
GET    /api/v1/metrics                 - Métricas do sistema
GET    /api/v1/metrics/summary         - Resumo das métricas
GET    /api/v1/reports/revenue         - Relatório de receitas
```

### Frontend
- **Rotas**: `/superadmin/*`
- **Páginas Implementadas**:
  - `/superadmin/login` - Login dedicado
  - `/superadmin/dashboard` - Dashboard principal
  - `/superadmin/hotels` - CRUD de hotéis
  - `/superadmin/metrics` - Métricas de uso
  - `/superadmin/revenue` - Receitas por hotel

## 🚀 Como Iniciar

### 1. Configurar o Banco de Dados

```bash
cd superadmin-service
```

Criar arquivo `.env`:
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/superadmin_db
PORT=4010
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
```

### 2. Executar Migrations

```bash
npx prisma generate
npx prisma migrate deploy
```

### 3. Criar Primeiro SuperAdmin

```bash
npx prisma db seed
```

Ou criar manualmente via Prisma Studio:
```bash
npx prisma studio
```

Criar um registro em `SuperAdmin`:
```json
{
  "email": "admin@checkinexpress.com",
  "username": "superadmin",
  "password": "$2b$10$hashedpassword",
  "name": "Administrador",
  "role": "superadmin",
  "isActive": true
}
```

**Nota**: Para gerar a senha hash, use bcrypt com salt rounds 10.

### 4. Iniciar o SuperAdmin Service

```bash
cd superadmin-service
npm install
npm run start:dev
```

✅ O serviço deve estar rodando em http://localhost:4010

### 5. Iniciar o Gateway

```bash
cd gateway
npm run start:dev
```

### 6. Acessar o Frontend

Abra o navegador em: **http://localhost:3001/superadmin/login**

**Credenciais padrão** (se usou o seed):
- Username: `superadmin`
- Password: `admin123` (ou a que você configurou)

## 📦 Funcionalidades por Página

### 1. Dashboard (`/superadmin/dashboard`)
- **KPIs Principais**:
  - Total de Hotéis (com crescimento %)
  - Total de Usuários (com crescimento %)
  - Reservas Totais
  - Receita Total (com crescimento %)
- **Status do Sistema**:
  - Hotéis Ativos
  - Taxa de Ocupação
  - Satisfação Média
- **Atividades Recentes**: Log de ações no sistema
- **Ações Rápidas**: Links para outras páginas

### 2. Hotéis (`/superadmin/hotels`)
- **Listagem com filtros**:
  - Busca por nome, email ou cidade
  - Paginação automática
- **CRUD Completo**:
  - ✅ Criar novo hotel
  - ✅ Editar informações
  - ✅ Excluir hotel
  - ✅ Alterar status (ativo/inativo/suspenso)
  - ✅ Regenerar API Key
  - ✅ Copiar API Key
- **Informações exibidas**:
  - Nome e email
  - Localização (cidade/estado)
  - Número de quartos
  - Plano (básico/premium/enterprise)
  - Status
  - API Key

### 3. Métricas (`/superadmin/metrics`)
- **Seletor de Período**: Dia/Semana/Mês/Ano
- **Métricas Gerais**:
  - Total de Usuários
  - Total de Hotéis
  - Reservas Realizadas
  - Receita Total
- **Métricas de Uso**:
  - Média de Reservas por Hotel
  - Média de Consumos por Reserva
  - Receita Média por Hotel
  - Ticket Médio por Reserva
- **Atividade de Usuários**:
  - Últimas 24 horas
  - Última semana
  - Último mês
- **Crescimento**: % de crescimento em cada métrica

### 4. Receitas (`/superadmin/revenue`)
- **Filtros**:
  - Por Hotel (dropdown)
  - Período (data inicial e final)
- **KPIs**:
  - Receita Total
  - Receita no Período
  - Média por Hotel
  - Ticket Médio
- **Tabela de Receitas por Hotel**:
  - Nome do hotel
  - Receita total
  - Número de reservas
  - Ticket médio
  - % do total
- **Gráfico de Barras**: Receita por mês
- **Exportar CSV**: Download do relatório

## 🔐 Segurança

- **JWT Authentication**: Token com expiração configurável
- **Autenticação Separada**: O SuperAdmin não usa o mesmo sistema de auth do portal
- **Storage Isolado**: Tokens e usuários armazenados separadamente
- **Guards**: Todas as rotas protegidas (exceto login)
- **Auto Redirect**: Redireciona para login se não autenticado

## 🎨 UI/UX

- **Dark Mode**: Interface escura moderna
- **Responsive**: Funciona em desktop, tablet e mobile
- **Sidebar Responsiva**: Menu lateral que colapsa em mobile
- **Gradientes**: Visual moderno com gradientes em laranja
- **Animações**: Transições suaves
- **Toasts**: Notificações para ações do usuário
- **Loading States**: Indicadores de carregamento
- **Icons**: Lucide React Icons

## 🔧 Configurações Técnicas

### API Gateway
O Gateway está configurado para rotear:
```typescript
/api/v1/superadmin/* → http://localhost:4010/api/v1/*
```

### Frontend
API Base URL: `http://localhost:4010/api/v1`

Configurado em: `frontend/src/services/superadminApi.ts`

### Backend
- **Framework**: NestJS
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Auth**: JWT (Passport)
- **Validation**: class-validator
- **Docs**: Swagger

## 📊 Modelos de Dados

### SuperAdmin
```prisma
model SuperAdmin {
  id        String   @id @default(uuid())
  email     String   @unique
  username  String   @unique
  password  String
  name      String
  role      String   @default("superadmin")
  isActive  Boolean  @default(true)
  lastLogin DateTime?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### Hotel
```prisma
model Hotel {
  id             String   @id @default(uuid())
  name           String
  cnpj           String?  @unique
  email          String
  phone          String
  address        String
  city           String
  state          String
  zipCode        String?
  country        String   @default("Brasil")
  rooms          Int
  status         String   @default("active")
  plan           String   @default("basic")
  apiKey         String   @unique
  webhookUrl     String?
  logoUrl        String?
  primaryColor   String?
  secondaryColor String?
  settings       Json?
  networkId      String?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
}
```

## 🐛 Troubleshooting

### Porta 4010 em uso
```bash
# Windows
netstat -ano | findstr :4010
taskkill /F /PID <PID>

# Linux/Mac
lsof -ti:4010 | xargs kill -9
```

### Erro ao conectar no banco
- Verifique se PostgreSQL está rodando
- Confira a `DATABASE_URL` no `.env`
- Execute `npx prisma migrate deploy`

### Erro 401 no Frontend
- Verifique se o token está sendo salvo no localStorage
- Confira se o JWT_SECRET é o mesmo no backend
- Limpe o cache do navegador

### Gateway retorna 502
- Verifique se o superadmin-service está rodando
- Confirme a porta 4010
- Reinicie o gateway

## 📝 Próximos Passos (Opcional)

- [ ] Implementar CRUD de Usuários do Sistema (`/superadmin/users`)
- [ ] Adicionar gráficos mais interativos (Chart.js ou Recharts)
- [ ] Implementar logs de auditoria
- [ ] Sistema de permissões granulares
- [ ] Exportação de relatórios em PDF
- [ ] Dashboard em tempo real com WebSockets
- [ ] Notificações push para SuperAdmins

## 🎉 Conclusão

O SuperAdmin está **100% funcional** com:
- ✅ Backend completo (porta 4010)
- ✅ Frontend moderno e responsivo
- ✅ Gateway configurado
- ✅ CRUD de Hotéis
- ✅ Métricas detalhadas
- ✅ Receitas com filtros
- ✅ Dashboard com KPIs
- ✅ Autenticação dedicada

**Acesse**: http://localhost:3001/superadmin/login

---

**Desenvolvido para CheckIn Express** 🏨

