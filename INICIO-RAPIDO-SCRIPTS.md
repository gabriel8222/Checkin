# INICIO RAPIDO - Scripts de Automacao

## OPCAO 1: ESSENCIAIS EM UM TERMINAL (Recomendado)

Para iniciar apenas o necessario em **uma unica janela**:

```powershell
cd C:\Users\Gabriel\Documentos\Checkin-integracao

# Parar processos Node existentes
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force

# Iniciar essenciais (Hotel Management + Session Service + Frontend Web)
.\start-essentials.ps1
```

**Aguarde 30 segundos** e acesse:
- Frontend Web: http://localhost:3001
- Hotel Management: http://localhost:4006/api/docs
- Session Service: http://localhost:5001/api/docs

---

## OPCAO 2: TUDO EM UM TERMINAL

Para iniciar **TODOS** os servicos em um terminal:

```powershell
cd C:\Users\Gabriel\Documentos\Checkin-integracao

Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force

.\start-all-single-terminal.ps1
```

**Aguarde 60 segundos**

**Servicos iniciados:**
- 6 servicos web
- 2 servicos totem
- 1 frontend web

---

## OPCAO 3: MULTIPLAS JANELAS (Modo Antigo)

```powershell
.\start-all.ps1
```

Abre **13 janelas PowerShell separadas**

---

## FRONTEND DO TOTEM (Separado)

Depois de iniciar os servicos:

```powershell
cd CheckInExpress\totem-microservices\totem-frontend
npx expo start --lan
```

Escaneie o QR Code no dispositivo!

---

## PARAR TUDO

Pressione **Ctrl+C** no terminal onde os servicos estao rodando

Ou execute:
```powershell
Get-Process node | Stop-Process -Force
```

---

## RESOLVER PROBLEMA DO SUPERADMIN

O frontend estava tentando acessar porta **4010**, mas o servico esta na **4006**.

**Solucao executada:**
- Arquivo `.env.local` criado com `NEXT_PUBLIC_SUPERADMIN_API_URL=http://localhost:4006/api/v1`
- Frontend **precisa ser reiniciado** para ler o .env.local

**Reiniciar frontend:**
1. Ctrl+C no terminal do frontend
2. `npm run dev` novamente
3. Recarregar pagina (F5)

---

## VERIFICAR SE ESTA FUNCIONANDO

```powershell
# API retornando hoteis?
curl http://localhost:4006/api/v1/hotels

# Frontend web abrindo?
start http://localhost:3001

# Session Service retornando hoteis?
curl http://localhost:5001/api/v1/totem/hotels
```

---

## COMPARACAO DOS SCRIPTS

| Script | Janelas | Servicos | Uso |
|--------|---------|----------|-----|
| **start-essentials.ps1** | 1 | 3 essenciais | Desenvolvimento rapido |
| **start-all-single-terminal.ps1** | 1 | 9 completos | Tudo em um terminal |
| **start-all.ps1** | 13 | 12 servicos | Multiplas janelas |

**Recomendacao:** Use `start-essentials.ps1` para desenvolvimento diario!

---

## WORKFLOW COMPLETO

```powershell
# 1. Primeira vez hoje
cd C:\Users\Gabriel\Documentos\Checkin-integracao
.\start-essentials.ps1

# 2. Aguardar 30 segundos

# 3. Acessar frontend web
start http://localhost:3001

# 4. Iniciar frontend totem (outro terminal)
cd CheckInExpress\totem-microservices\totem-frontend
npx expo start --lan

# 5. Fim do dia
Get-Process node | Stop-Process -Force
```

**Simples e rapido!**
