# 🚨 SOLUÇÃO RÁPIDA - Dashboard com Erro 502/404

## ⚡ **PROBLEMA**

O Dashboard está dando erro 502 (Bad Gateway) ou 404 (Not Found) porque:
- O **hotel-management-service** não está rodando na porta 4006
- Ou o serviço está rodando mas o endpoint não está disponível

---

## ✅ **SOLUÇÃO EM 3 PASSOS**

### **1️⃣ Verificar se o hotel-management-service está rodando**

```bash
# Execute este comando:
netstat -an | findstr :4006
```

**Se NÃO aparecer nada**: O serviço não está rodando. Vá para o passo 2.

**Se aparecer algo como**:
```
TCP    0.0.0.0:4006           0.0.0.0:0              LISTENING
```
O serviço está rodando! Vá para o passo 3.

---

### **2️⃣ Iniciar o hotel-management-service**

```bash
# Abra um NOVO terminal (PowerShell)
cd C:\Users\Gabriel\Documents\Checkin_portal_hoteis\hotel-portal-microservices\hotel-management-service

# Instalar dependências (se necessário)
npm install

# Iniciar o serviço
npm run start:dev
```

**Aguarde aparecer**:
```
[Nest] INFO [NestFactory] Starting Nest application...
[Nest] INFO [InstanceLoader] AppModule dependencies initialized
[Nest] INFO [RoutesResolver] HotelPortalController {/hotel-portal}
[Nest] INFO [RouterExplorer] Mapped {/hotel-portal/dashboard, GET} route
[Nest] INFO [NestApplication] Nest application successfully started
[Nest] INFO Application is running on: http://localhost:4006
```

---

### **3️⃣ Testar se o endpoint está funcionando**

Abra outro terminal e execute:

```bash
# Testar health check
curl http://localhost:4006/health
```

**Resposta esperada**:
```json
{
  "status": "ok",
  "info": {
    "database": {"status": "up"},
    "memory": {"status": "up"}
  }
}
```

**Testar endpoint do dashboard**:
```bash
curl http://localhost:4006/hotel-portal/dashboard
```

**Resposta esperada** (erro 401 é OK - significa que está funcionando):
```json
{"statusCode":401,"message":"Unauthorized"}
```

---

## 🎯 **TESTE COMPLETO**

### **Serviços necessários para o Dashboard:**

1. **PostgreSQL** (Porta 5432) - Banco de dados
2. **Gateway** (Porta 3000) - Roteador de requisições
3. **Hotel Management Service** (Porta 4006) - **ESSENCIAL PARA DASHBOARD**
4. **Frontend** (Porta 3001) - Interface

### **Verificar todos os serviços:**

```bash
# PostgreSQL
Get-Process postgres -ErrorAction SilentlyContinue

# Gateway
netstat -an | findstr :3000

# Hotel Management Service
netstat -an | findstr :4006

# Frontend
netstat -an | findstr :3001
```

---

## 🔧 **INICIAR TUDO DE UMA VEZ**

Se você quer iniciar TODOS os serviços de uma vez:

```bash
cd C:\Users\Gabriel\Documents\Checkin_portal_hoteis\hotel-portal-microservices

# Execute o script de inicialização
.\start-all-services.ps1
```

**IMPORTANTE**: Aguarde cada serviço iniciar antes do próximo (aprox. 10-15 segundos por serviço).

---

## 🧪 **TESTE FINAL NO NAVEGADOR**

1. **Acesse**: http://localhost:3001/auth/login
2. **Faça login** com suas credenciais
3. **Acesse**: http://localhost:3001/dashboard
4. **Verifique**:
   - ✅ Estatísticas aparecem
   - ✅ Gráficos carregam
   - ✅ Sem erros no console (F12)

---

## 🐛 **SE AINDA DER ERRO**

### **Erro 502 - Bad Gateway**

```bash
# 1. Parar o hotel-management-service
# Pressione Ctrl+C no terminal onde está rodando

# 2. Limpar e reinstalar
cd hotel-management-service
rm -rf node_modules
npm install

# 3. Verificar banco de dados
# O Prisma precisa estar configurado
npx prisma generate

# 4. Iniciar novamente
npm run start:dev
```

### **Erro 404 - Not Found**

O endpoint `/hotel-portal/dashboard` não existe. Verifique se você aplicou as mudanças:

```bash
# Verifique se o arquivo foi modificado
cd hotel-management-service
cat src/modules/hotel-portal/hotel-portal.controller.ts | findstr "dashboard"
```

**Deve aparecer**:
```typescript
@Get('dashboard')
async getDashboard() {
```

**Se NÃO aparecer**: Os arquivos não foram atualizados. Copie novamente:

### **Erro de Conexão com Banco**

```bash
cd hotel-management-service

# Verificar arquivo .env
cat .env

# Deve ter:
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/hotel_management_db?schema=public"

# Se não tiver, crie:
echo 'DATABASE_URL="postgresql://postgres:postgres@localhost:5432/hotel_management_db?schema=public"' > .env

# Execute as migrations
npx prisma migrate dev
npx prisma generate
```

---

## 📝 **CHECKLIST RÁPIDO**

Antes de testar o Dashboard:

- [ ] PostgreSQL rodando
- [ ] Hotel Management Service rodando (porta 4006)
- [ ] Gateway rodando (porta 3000)
- [ ] Frontend rodando (porta 3001)
- [ ] Fez login no sistema
- [ ] Console do navegador sem erros

---

## 🆘 **COMANDOS DE EMERGÊNCIA**

### **Resetar Tudo e Começar do Zero**

```bash
# 1. Parar TODOS os serviços (Ctrl+C em todos os terminais)

# 2. Matar processos nas portas
Stop-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess -Force
Stop-Process -Id (Get-NetTCPConnection -LocalPort 3001).OwningProcess -Force
Stop-Process -Id (Get-NetTCPConnection -LocalPort 4006).OwningProcess -Force

# 3. Limpar e reinstalar hotel-management-service
cd hotel-management-service
rm -rf node_modules dist
npm install
npx prisma generate

# 4. Iniciar serviços na ordem
# Terminal 1: Gateway
cd gateway
npm run start:dev

# Terminal 2: Hotel Management (AGUARDE o gateway iniciar!)
cd hotel-management-service
npm run start:dev

# Terminal 3: Frontend (AGUARDE os serviços backend iniciarem!)
cd frontend
npm run dev
```

---

## 🎉 **SUCESSO!**

Se tudo funcionou, você deve ver:

1. **Dashboard com dados**:
   - Total de Hospedagens
   - Hospedagens Ativas
   - Check-ins Hoje
   - Check-outs Hoje
   - Receita do Mês
   - Ocupação Atual

2. **Gráficos**:
   - Hospedagens por Mês (linha)
   - Check-ins por Dia (barras)

3. **Console sem erros**

---

**🚀 Problema resolvido! O Dashboard está funcionando com dados reais do banco de dados.**






