# Hotel Portal - CheckIn Express

## 🚀 Configuração de Portas

### Portas Padrão:
- **Hotel Portal (Frontend)**: `http://localhost:3000`
- **Backend API**: `http://localhost:3001`

## 📋 Scripts Disponíveis

### Desenvolvimento:
```bash
# Iniciar apenas o Hotel Portal
npm run dev

# Iniciar apenas o Backend
npm run dev:backend

# Iniciar ambos (em terminais separados)
npm run dev:hotel-portal  # Terminal 1
npm run dev:backend       # Terminal 2
```

### Outros Comandos:
```bash
# Build para produção
npm run build

# Iniciar em produção
npm run start

# Linting
npm run lint
npm run lint:fix

# Testes
npm run test
npm run test:ui
npm run test:coverage

# E2E Tests
npm run e2e
npm run e2e:open
```

## 🔐 Credenciais de Acesso

### Usuário Admin:
- **Email**: `admin@hotel.com`
- **Senha**: `admin123`

### Usuário Alternativo:
- **Email**: `admin@checkin.com`
- **Senha**: `admin123`

## 🌐 URLs de Acesso

- **Hotel Portal**: http://localhost:3000
- **Login**: http://localhost:3000/login
- **Dashboard**: http://localhost:3000/dashboard
- **Reservas**: http://localhost:3000/bookings

## 🔧 Configurações

### Variáveis de Ambiente:
- `NEXT_PUBLIC_API_URL`: URL da API do backend (padrão: http://localhost:3001/api/v1)

### Tecnologias Utilizadas:
- **Frontend**: Next.js 15 + React 19 + TypeScript
- **Styling**: Tailwind CSS + CSS Variables
- **State Management**: Zustand
- **HTTP Client**: Axios
- **UI Components**: Ant Design + Headless UI
- **Charts**: ECharts
- **Forms**: React Hook Form + Zod
- **Testing**: Vitest + Testing Library

## 🎨 Identidade Visual

### Cores Principais:
- **Primary**: Laranja (#f97316) - CheckIn Express
- **Secondary**: Cinza neutro
- **Success**: Verde
- **Warning**: Amarelo
- **Error**: Vermelho

### Logo:
- Design moderno com gradiente laranja
- Pin de localização integrado
- Elementos de velocidade/asas

## 📱 Funcionalidades

### Módulos Disponíveis:
- ✅ **Dashboard** - Visão geral e métricas
- ✅ **Reservas** - Gestão completa de hospedagens
- ✅ **Usuários** - Administração de usuários
- ✅ **Financeiro** - Controle financeiro
- ✅ **Consumo** - Gestão de consumos
- ✅ **Check-in Manual** - Processo manual de check-in
- ✅ **Relatórios** - Geração de relatórios
- ✅ **Configurações** - Configurações do sistema

### Recursos Avançados:
- 🔐 **Autenticação JWT**
- 🔒 **2FA (MFA)**
- 📊 **Gráficos Interativos**
- 🔍 **Filtros Avançados**
- 📱 **Design Responsivo**
- ♿ **Acessibilidade**
- 🌙 **Modo Escuro**
- ⚡ **Performance Otimizada**

## 🚨 Troubleshooting

### Problemas Comuns:

1. **Porta 3000 em uso:**
   ```bash
   # Verificar processos na porta
   netstat -ano | findstr :3000
   
   # Matar processo se necessário
   taskkill /PID <PID> /F
   ```

2. **Backend não conecta:**
   - Verificar se o backend está rodando na porta 3001
   - Verificar se a URL da API está correta

3. **Erro de dependências:**
   ```bash
   npm install --legacy-peer-deps
   ```

## 📞 Suporte

Para problemas ou dúvidas, consulte a documentação do projeto principal ou entre em contato com a equipe de desenvolvimento.
