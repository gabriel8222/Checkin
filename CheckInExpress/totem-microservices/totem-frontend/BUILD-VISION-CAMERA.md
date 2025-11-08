# 📸 Build com React Native Vision Camera

## ✅ O Que Foi Feito

1. ✅ Instalado `react-native-vision-camera`
2. ✅ Instalado `vision-camera-code-scanner` (para QR codes)
3. ✅ Configurado `app.config.js` com plugin
4. ✅ Criado `VisionQRScannerScreen` (substitui `QRScannerScreen`)
5. ✅ Criado `VisionFacialCaptureScreen` (substitui `FacialCaptureScreen`)
6. ✅ Executado `expo prebuild` (criado pasta `android/`)

## 🏗️ Compilar e Testar (Android)

### Opção 1: **Build de Desenvolvimento** (RECOMENDADO para testes)

```powershell
# No diretório totem-frontend/
npx expo run:android
```

**O que faz:**
- Compila APK de desenvolvimento
- Instala automaticamente no dispositivo/emulador
- Inicia Metro Bundler (hot reload funciona!)
- **TESTE RÁPIDO** - ideal para desenvolvimento

### Opção 2: **Build de Produção** (APK final)

```powershell
# No diretório totem-frontend/
cd android
./gradlew assembleRelease

# APK gerado em:
# android/app/build/outputs/apk/release/app-release.apk
```

**O que faz:**
- Compila APK otimizado para produção
- Sem Metro Bundler
- Pronto para distribuição

## 📋 Pré-requisitos

### Para Windows:

1. **Android Studio** instalado
2. **Android SDK** (API 25-34)
3. **Java JDK 17** ou superior
4. **Variáveis de ambiente:**
   ```
   ANDROID_HOME=C:\Users\SeuUsuario\AppData\Local\Android\Sdk
   JAVA_HOME=C:\Program Files\Java\jdk-17
   ```

### Verificar Instalação:

```powershell
# Verificar Java
java -version

# Verificar Android SDK
adb version

# Listar dispositivos conectados
adb devices
```

## 🚀 Executar Build de Desenvolvimento

### 1. Conectar Dispositivo Android

- **Via USB:**
  - Ativar "Depuração USB" no Android
  - Conectar cabo USB
  - Verificar: `adb devices`

- **Via Wi-Fi (Android 11+):**
  ```powershell
  # 1. Conectar por USB primeiro
  adb tcpip 5555
  
  # 2. Descobrir IP do dispositivo (Configurações > Sobre > Status)
  adb connect 192.168.0.X:5555
  
  # 3. Desconectar USB
  ```

- **Emulador Android Studio:**
  - Abrir Android Studio > Device Manager
  - Criar/iniciar emulador

### 2. Build e Instalação

```powershell
# Limpar cache se necessário
cd android
./gradlew clean
cd ..

# Build e instalar
npx expo run:android
```

**Aguardar:**
- ⏱️ Primeira compilação: 5-15 minutos
- ⚡ Compilações seguintes: 1-3 minutos

## 🧪 Testar Câmeras

### VisionQRScanner (Câmera Traseira):
1. Abrir app
2. Click "Check-In"
3. **Câmera traseira abre instantaneamente** ✅
4. Escanear QR code OU entrada manual

### VisionFacialCapture (Câmera Frontal):
1. Após validar QR/CPF
2. **Câmera frontal abre SEM ERRO!** ✅
3. Tirar foto do rosto
4. Validação facial funcionando

## 📊 Comparação: Expo Camera vs Vision Camera

| Recurso | Expo Camera | Vision Camera |
|---------|-------------|---------------|
| Múltiplas câmeras | ❌ Bug Android | ✅ Funciona |
| Performance | 🐢 Lenta | ⚡ Rápida |
| Qualidade foto | 📷 OK | 📸 Excelente |
| QR Code scan | 🔍 Básico | 🔍 Avançado |
| Controle exposição | ❌ Não | ✅ Sim |
| Zoom | ❌ Não | ✅ Sim |
| Flash | ⚡ Básico | ⚡ Avançado |

## 🔧 Troubleshooting

### Erro: "SDK location not found"
```powershell
# Criar local.properties
cd android
echo "sdk.dir=C:\\Users\\SeuUsuario\\AppData\\Local\\Android\\Sdk" > local.properties
```

### Erro: "Java version incompatible"
- Instalar JDK 17 ou 21
- Atualizar JAVA_HOME

### Erro: "No devices found"
```powershell
# Verificar dispositivos
adb devices

# Reiniciar ADB
adb kill-server
adb start-server
```

### Erro de permissão da câmera
- Desinstalar app completamente
- Reinstalar
- Permitir permissões quando solicitado

## 📝 Próximos Passos

1. ✅ Build de desenvolvimento: `npx expo run:android`
2. 🧪 Testar QR Scanner (câmera traseira)
3. 🧪 Testar Facial Capture (câmera frontal)
4. ✅ **Confirmar que NÃO TEM MAIS ERRO!**
5. 🎉 Celebrar!

---

## 🎯 Comandos Rápidos

```powershell
# Build e instalar (desenvolvimento)
npx expo run:android

# Limpar cache
cd android && ./gradlew clean && cd ..

# Build produção
cd android && ./gradlew assembleRelease

# Listar dispositivos
adb devices

# Ver logs
npx expo start
```

---

**PRONTO PARA TESTAR!** 🚀

Execute: `npx expo run:android` e me confirme se as câmeras funcionam!





