# Guia de Solução de Problemas - Hotel Portal

## Erros de Conectividade

### Problema: "Network Error" ou "Erro de rede"

**Sintomas:**

- Mensagens de erro: "Network Error", "Erro de rede", "Cannot connect to server"
- Componente de status mostra "Desconectado"
- Página não carrega dados do backend

**Soluções:**

#### 1. Verificar se o Backend está Rodando

```bash
# Navegar para a pasta do backend
cd backend

# Verificar se as dependências estão instaladas
npm install

# Iniciar o servidor de desenvolvimento
npm run start:dev
```

**Verificar se está funcionando:**

- Abrir http://localhost:3001/api/v1/health no navegador
- Deve retornar: `{"status":"ok","timestamp":"...","message":"Backend is running!"}`

#### 2. Verificar Portas

```bash
# Verificar se a porta 3001 está em uso
netstat -ano | findstr :3001

# Se estiver em uso, matar o processo
taskkill /PID <PID> /F
```

#### 3. Verificar Variáveis de Ambiente

**Arquivo:** `hotel-portal/.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
```

#### 4. Usar Script de Verificação

```bash
# No hotel-portal
npm run check-backend

# Ou iniciar com verificação automática
npm run dev:with-backend
```

### Problema: "Timeout" ou "ECONNABORTED"

**Sintomas:**

- Requisições demoram muito para responder
- Erro: "Request timeout" ou "ECONNABORTED"

**Soluções:**

#### 1. Aumentar Timeout

O timeout já foi aumentado para 15 segundos. Se ainda houver problemas:

#### 2. Verificar Performance do Backend

```bash
# Verificar uso de CPU e memória
tasklist | findstr node

# Reiniciar o backend se necessário
cd backend
npm run start:dev
```

#### 3. Verificar Conexão de Internet

- Testar conectividade: `ping google.com`
- Verificar firewall do Windows

### Problema: "Erro de Autenticação" (401)

**Sintomas:**

- Erro 401 Unauthorized
- Redirecionamento para página de login

**Soluções:**

#### 1. Limpar Token Inválido

```javascript
// No console do navegador
localStorage.removeItem("hotel-portal-token");
```

#### 2. Fazer Login Novamente

- Acessar http://localhost:3002/login
- Fazer login com credenciais válidas

### Problema: "Cannot read properties of null"

**Sintomas:**

- Erro de runtime ao acessar propriedades de objetos nulos
- Página quebra ao tentar exibir dados

**Soluções:**

#### 1. Verificar Dados da API

- Os dados retornados podem estar incompletos
- Verificar se o backend está retornando a estrutura esperada

#### 2. Usar Verificações de Segurança

O código já foi atualizado com verificações de segurança:

```typescript
// Antes (causava erro)
searchResult.hospedagem.fnrh.dataEntradaPrevista;

// Depois (seguro)
searchResult.hospedagem.fnrh?.dataEntradaPrevista;
```

## Comandos Úteis

### Iniciar Todo o Sistema

```bash
# Terminal 1 - Backend
cd backend
npm run start:dev

# Terminal 2 - Hotel Portal
cd hotel-portal
npm run dev

# Terminal 3 - Verificar status
cd hotel-portal
npm run check-backend
```

### Verificar Logs

```bash
# Backend logs
cd backend
npm run start:dev

# Frontend logs (no console do navegador)
F12 > Console
```

### Limpar Cache

```bash
# Limpar cache do Next.js
cd hotel-portal
npm run clean

# Limpar node_modules (se necessário)
rm -rf node_modules
npm install
```

## Estrutura de URLs

- **Backend:** http://localhost:3001/api/v1
- **Hotel Portal:** http://localhost:3002
- **Health Check:** http://localhost:3001/api/v1/health

## Componentes de Debug

### ConnectionStatus

Mostra o status de conectividade em tempo real no canto superior direito.

### ConnectionError

Exibe erros de conectividade de forma amigável com sugestões de solução.

## Logs de Debug

Os logs detalhados estão habilitados para ajudar no diagnóstico:

```javascript
// Logs de requisição
🚀 Requisição sendo feita para: /hotel-portal/bookings
🔧 Método: GET
🌐 Base URL: http://localhost:3001/api/v1

// Logs de erro
❌ Erro na requisição API: {
  message: "Network Error",
  code: "NETWORK_ERROR",
  status: "N/A"
}
```

## Contato

Se os problemas persistirem, verifique:

1. Logs do console do navegador (F12)
2. Logs do terminal do backend
3. Status da rede e firewall
4. Versões das dependências
