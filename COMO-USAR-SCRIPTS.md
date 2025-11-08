# 🎯 COMO USAR OS SCRIPTS - GUIA RÁPIDO

## ⚡ INÍCIO RÁPIDO (Primeiro Uso Hoje)

```powershell
cd C:\Users\Gabriel\Documentos\Checkin-integracao

# Iniciar TUDO de uma vez
.\start-all.ps1
```

**Aguarde:** ~60 segundos para todos os serviços iniciarem

**Resultado:**
- ✅ 11 containers Docker rodando
- ✅ 6 serviços web rodando (em 6 janelas)
- ✅ 1 frontend web rodando
- ✅ 5 serviços totem rodando (em 5 janelas)
- ✅ Total: **13 janelas PowerShell** + Docker

---

## 📱 Iniciar Frontend do Totem

Após executar `start-all.ps1`:

```powershell
cd C:\Users\Gabriel\Documentos\Checkin-integracao\CheckInExpress\totem-microservices\totem-frontend

npx expo start --lan
```

**No dispositivo totem:** Escaneie o QR Code com Expo Go

---

## 🌐 Acessar as Interfaces

### Frontend Web (Portal Admin)
```
http://localhost:3001
```

### Swagger APIs
```
http://localhost:4001/api/docs  - Auth Service
http://localhost:4002/api/docs  - Booking Service
http://localhost:4003/api/docs  - Guest Service
http://localhost:4004/api/docs  - Financial Service
http://localhost:4006/api/docs  - Hotel Management ⭐
http://localhost:5001/api/docs  - Session Service (Totem) ⭐
http://localhost:8888/docs      - Python Facial ⭐
```

---

## 🛑 ENCERRAR TUDO

```powershell
cd C:\Users\Gabriel\Documentos\Checkin-integracao

.\stop-all-services.ps1
```

**O que faz:**
- Lista todos os processos Node.js
- Pergunta confirmação
- Encerra todos

**Containers Docker continuam rodando!** Para parar:
```powershell
docker-compose -f docker-compose.integrated.yml stop
```

---

## 🔧 SCRIPTS INDIVIDUAIS

### Apenas Serviços Web

```powershell
cd hotel-portal-microservices
.\start-all-services.ps1
```

**Uso:** Quando você está desenvolvendo apenas o módulo web

---

### Apenas Serviços Totem

```powershell
cd CheckInExpress\totem-microservices
.\start-all-totem-services.ps1
```

**Uso:** Quando você está desenvolvendo apenas o módulo totem

---

## 📋 CHECKLIST DIÁRIO

### 🌅 Início do Dia

- [ ] Abrir Docker Desktop
- [ ] Executar `.\start-all.ps1`
- [ ] Aguardar 60 segundos
- [ ] Acessar http://localhost:3001 (web)
- [ ] Iniciar frontend totem (Expo)
- [ ] ☕ Pegar café enquanto tudo inicia

### 🌆 Durante o Desenvolvimento

- [ ] Modificar código
- [ ] Salvar arquivo (auto-reload ativo)
- [ ] Aguardar ~5-10 segundos
- [ ] Testar no navegador/totem

### 🌙 Fim do Dia

- [ ] Executar `.\stop-all-services.ps1`
- [ ] *(Opcional)* `docker-compose -f docker-compose.integrated.yml stop`
- [ ] Fechar Docker Desktop (economizar RAM)

---

## 🚨 PROBLEMAS COMUNS

### "Porta já está em uso"

**Solução:**
```powershell
# Ver qual processo está na porta
netstat -ano | findstr ":5001"

# Parar todos os Node.js
Get-Process node | Stop-Process -Force

# Tentar novamente
.\start-all.ps1
```

---

### "Docker não está rodando"

**Solução:**
1. Abrir Docker Desktop
2. Aguardar iniciar completamente
3. Executar `.\start-all.ps1` novamente

---

### "Serviço não inicia"

**Solução:**
```powershell
# Ir na janela do serviço com problema
# Ver o erro no terminal
# Geralmente é:

# 1. Dependências faltando
cd <pasta-do-servico>
npm install

# 2. Porta em uso
netstat -ano | findstr ":<porta>"
taskkill /F /PID <PID>

# 3. Banco não está rodando
docker ps | findstr postgres
docker-compose -f docker-compose.integrated.yml up -d postgres-<nome>
```

---

### "Frontend Web não mostra hotéis"

**Verificar:**
```powershell
# 1. Hotel Management está rodando?
curl http://localhost:4006/api/v1/hotels

# 2. Tem hotéis no banco?
# Se retornar array vazio, execute:
cd hotel-portal-microservices\hotel-management-service
npm run prisma:seed

# 3. Frontend aponta para porta correta?
# Verificar: hotel-portal-microservices/frontend/.env.local
# Deve ter: NEXT_PUBLIC_SUPERADMIN_API_URL=http://localhost:4006/api/v1

# 4. Reiniciar frontend
# Ctrl+C na janela do frontend
npm run dev
```

---

### "Totem não mostra hotéis"

**Verificar:**
```powershell
# 1. Session Service está rodando?
curl http://localhost:5001/api/v1/totem/hotels

# 2. Frontend totem aponta para porta correta?
# Verificar: CheckInExpress/totem-microservices/totem-frontend/src/services/hotel.service.ts
# Linha 6 deve ter: SESSION_SERVICE_URL = 'http://localhost:5001'

# 3. Recarregar app no totem
# Pressione 'r' no terminal do Expo
```

---

## 🎯 COMANDOS MAIS USADOS

```powershell
# Iniciar tudo
.\start-all.ps1

# Parar tudo
.\stop-all-services.ps1

# Ver o que está rodando
Get-Process node
docker ps

# Testar APIs
curl http://localhost:4006/api/v1/hotels
curl http://localhost:5001/api/v1/totem/hotels

# Acessar frontends
start http://localhost:3001  # Web
npx expo start --lan         # Totem (na pasta totem-frontend)
```

---

## 📊 ESTRUTURA DE JANELAS

Após executar `start-all.ps1`, você terá:

### Janelas do Módulo Web (7):
1. Gateway
2. Auth Service
3. Booking Service
4. Guest Service
5. Financial Service
6. Hotel Management ⭐
7. Frontend Web

### Janelas do Módulo Totem (5):
8. Session Service ⭐
9. Validation Service
10. Facial Service
11. Notification Service
12. WebSocket Service

### Manual (você inicia):
13. Frontend Totem (Expo)

**Total: 13 processos Node.js**

---

## 💡 DICAS

### Organizar Janelas

- Use **Windows + Seta** para organizar as janelas
- Minimize as que não está usando
- Mantenha visíveis apenas:
  - Session Service (totem)
  - Hotel Management (web)
  - Frontend Web
  - Frontend Totem (Expo)

### Economizar Recursos

Se seu PC estiver lento, inicie apenas o essencial:

```powershell
# Apenas para desenvolver totem:
cd CheckInExpress\totem-microservices
.\start-all-totem-services.ps1

# Apenas para desenvolver web:
cd hotel-portal-microservices
.\start-all-services.ps1
```

---

## ✅ VERIFICAÇÃO RÁPIDA

Depois de iniciar tudo, execute:

```powershell
# Ver se tudo subiu
netstat -ano | findstr "LISTENING" | findstr "3000 3001 4001 4002 4003 4004 4006 5001 5002 5003 5004 5005 8888"
```

Deve mostrar **todas essas portas**! 🎉

---

## 🆘 SUPORTE

Se algo não funcionar:

1. **Leia os logs** na janela do serviço com problema
2. **Verifique as portas** com `netstat`
3. **Teste a API** com `curl`
4. **Reinicie o serviço** específico

**Boa sorte!** 🚀


