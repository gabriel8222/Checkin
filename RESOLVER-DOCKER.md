# 🐳 Como Resolver Problemas do Docker

## ❌ Erro Encontrado

```
error during connect: open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified.
```

Este erro significa que o **Docker Desktop não está rodando** ou está com problemas.

---

## ✅ SOLUÇÃO PASSO A PASSO

### 1. Fechar Docker Completamente

1. Clique com botão direito no ícone do Docker na bandeja do sistema
2. Selecione **"Quit Docker Desktop"**
3. Aguarde alguns segundos

### 2. Iniciar Docker como Administrador

1. Procure **"Docker Desktop"** no menu iniciar
2. Clique com botão direito
3. Selecione **"Executar como administrador"**
4. Aguarde até ver "Docker Desktop is running" (pode levar 1-2 minutos)

### 3. Verificar se Docker está Funcionando

Abra PowerShell e execute:

```powershell
docker ps
```

**Se funcionar**: Você verá uma lista (pode estar vazia) ✅

**Se NÃO funcionar**: Verá erro de conexão ❌

---

## 🔄 Depois de Resolver

Após o Docker estar funcionando:

```powershell
# Limpar tentativas anteriores
docker-compose -f docker-compose.integrated.yml down

# Executar setup novamente
.\setup-integrated-system.ps1
```

---

## 🆘 Se Ainda Não Funcionar

### Opção 1: Reiniciar Docker Engine

No Docker Desktop:
1. Vá em **Settings** (ícone da engrenagem)
2. Selecione **"Troubleshoot"**
3. Clique em **"Restart Docker"**

### Opção 2: Reinstalar Docker Desktop

1. Desinstale Docker Desktop
2. Reinicie o computador
3. Baixe a versão mais recente: https://www.docker.com/products/docker-desktop
4. Instale como administrador
5. Reinicie o computador novamente

### Opção 3: Ativar WSL2

O Docker funciona melhor com WSL2 no Windows:

```powershell
# Executar como Administrador
wsl --install
wsl --set-default-version 2
```

Depois reinicie o computador e abra Docker Desktop.

---

## ✅ Checklist Docker OK

Verifique se todos estão funcionando:

```powershell
# 1. Docker está rodando?
docker ps

# 2. Docker Compose funciona?
docker-compose version

# 3. Consegue baixar imagens?
docker pull hello-world

# 4. Consegue rodar container?
docker run hello-world
```

Se **TODOS** funcionarem ✅, execute:

```powershell
.\setup-integrated-system.ps1
```

---

## 📞 Informações do Erro

Se o problema persistir, verifique:

1. **Logs do Docker Desktop**:
   - Docker Desktop → Troubleshoot → View Logs

2. **Versão do Windows**:
   - Precisa Windows 10 versão 2004+ ou Windows 11

3. **Virtualização habilitada**:
   - Entre na BIOS e habilite "Intel VT-x" ou "AMD-V"

4. **Hyper-V habilitado** (Windows Pro/Enterprise):
   ```powershell
   # Como Administrador
   Enable-WindowsOptionalFeature -Online -FeatureName Microsoft-Hyper-V -All
   ```

---

**Importante**: O Docker Desktop precisa estar completamente iniciado antes de executar o setup!


