# 📱 Instalar Android SDK - Passo a Passo

## ✅ Opção 1: Android Studio (RECOMENDADO)

### Passo 1: Download

1. Acesse: https://developer.android.com/studio
2. Baixe **Android Studio** (última versão)
3. Execute o instalador

### Passo 2: Instalação

Durante a instalação, **MARCAR**:
- ✅ Android SDK
- ✅ Android SDK Platform
- ✅ Android Virtual Device
- ✅ Performance (Intel HAXM)

**Deixar caminho padrão:**
```
C:\Users\Gabriel\AppData\Local\Android\Sdk
```

### Passo 3: SDK Manager

1. Abrir **Android Studio**
2. Click em **More Actions** → **SDK Manager**
3. Aba **SDK Platforms**:
   - ✅ Android 14.0 (API 34) - **MARCAR TUDO**
   - ✅ Android 11.0 (API 30)
   - ✅ Android 7.1.1 (API 25)

4. Aba **SDK Tools**:
   - ✅ Android SDK Build-Tools 34
   - ✅ Android SDK Command-line Tools
   - ✅ Android SDK Platform-Tools
   - ✅ Android Emulator
   - ✅ Intel x86 Emulator Accelerator (HAXM)

5. Click **Apply** → **OK** (aguardar download)

### Passo 4: Variáveis de Ambiente

**PowerShell como Administrador:**

```powershell
# Definir ANDROID_HOME
[System.Environment]::SetEnvironmentVariable('ANDROID_HOME', 'C:\Users\Gabriel\AppData\Local\Android\Sdk', 'User')

# Adicionar ao PATH
$currentPath = [System.Environment]::GetEnvironmentVariable('Path', 'User')
$newPath = $currentPath + ';C:\Users\Gabriel\AppData\Local\Android\Sdk\platform-tools;C:\Users\Gabriel\AppData\Local\Android\Sdk\tools;C:\Users\Gabriel\AppData\Local\Android\Sdk\tools\bin'
[System.Environment]::SetEnvironmentVariable('Path', $newPath, 'User')

Write-Host "✅ Variáveis configuradas!" -ForegroundColor Green
Write-Host "⚠️ FECHE e ABRA o PowerShell novamente" -ForegroundColor Yellow
```

### Passo 5: Verificar

**Fechar e abrir novo PowerShell:**

```powershell
# Verificar ANDROID_HOME
$env:ANDROID_HOME

# Verificar ADB
adb version

# Se funcionar, está OK! ✅
```

---

## ⚡ Opção 2: SDK Apenas (Sem Android Studio)

### Passo 1: Download SDK Command-line Tools

1. Acesse: https://developer.android.com/studio#command-tools
2. Baixe: **Command line tools only** (Windows)
3. Extrair para: `C:\Android\cmdline-tools\latest\`

### Passo 2: Instalar SDK

```powershell
cd C:\Android\cmdline-tools\latest\bin

# Aceitar licenças
./sdkmanager --licenses

# Instalar componentes
./sdkmanager "platform-tools" "platforms;android-34" "build-tools;34.0.0" "cmdline-tools;latest"
```

### Passo 3: Variáveis de Ambiente

```powershell
[System.Environment]::SetEnvironmentVariable('ANDROID_HOME', 'C:\Android', 'User')
$currentPath = [System.Environment]::GetEnvironmentVariable('Path', 'User')
$newPath = $currentPath + ';C:\Android\platform-tools;C:\Android\cmdline-tools\latest\bin'
[System.Environment]::SetEnvironmentVariable('Path', $newPath, 'User')
```

---

## 🧪 Testar Instalação

```powershell
# Fechar e abrir novo PowerShell

# Verificar variáveis
echo $env:ANDROID_HOME
# Deve mostrar: C:\Users\Gabriel\AppData\Local\Android\Sdk

# Verificar ADB
adb version
# Deve mostrar versão

# Listar SDKs instalados
adb devices
# Deve funcionar (mesmo sem dispositivos)
```

---

## 🚀 Após Instalação

Voltar ao build:

```powershell
cd C:\Users\Gabriel\Documentos\Checkin-integracao\CheckInExpress\totem-microservices\totem-frontend

npx expo run:android
```

---

## 🐛 Troubleshooting

### Erro: "ANDROID_HOME not found"
```powershell
# Verificar variável
$env:ANDROID_HOME

# Se vazio, configurar novamente:
[System.Environment]::SetEnvironmentVariable('ANDROID_HOME', 'C:\Users\Gabriel\AppData\Local\Android\Sdk', 'User')

# FECHAR E ABRIR PowerShell
```

### Erro: "adb not recognized"
```powershell
# Adicionar ao PATH temporariamente (sessão atual)
$env:Path += ";C:\Users\Gabriel\AppData\Local\Android\Sdk\platform-tools"

# Testar
adb version

# Se funcionar, adicionar permanentemente:
$currentPath = [System.Environment]::GetEnvironmentVariable('Path', 'User')
$newPath = $currentPath + ';C:\Users\Gabriel\AppData\Local\Android\Sdk\platform-tools'
[System.Environment]::SetEnvironmentVariable('Path', $newPath, 'User')
```

### Erro: "SDK tools not found"
- Abrir Android Studio
- Tools → SDK Manager
- Instalar "Android SDK Command-line Tools"

---

## ⏱️ Tempo Estimado

- **Download Android Studio:** 5-10 minutos
- **Instalação:** 10-15 minutos  
- **Download SDKs:** 5-10 minutos
- **Configuração:** 2-3 minutos

**Total: ~30 minutos**

---

## 📝 Checklist

- [ ] Baixar Android Studio
- [ ] Instalar Android Studio
- [ ] Abrir SDK Manager
- [ ] Instalar SDK Platforms (API 25, 30, 34)
- [ ] Instalar SDK Tools
- [ ] Configurar ANDROID_HOME
- [ ] Adicionar ao PATH
- [ ] Fechar/abrir PowerShell
- [ ] Testar: `adb version`
- [ ] Executar: `npx expo run:android`

---

**COMECE PELA OPÇÃO 1!** (Android Studio é mais fácil) 🚀





