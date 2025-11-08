# CheckIn Express - Totem Frontend

Frontend do aplicativo de totem para check-in/check-out automatizado do CheckIn Express.

## 🚀 Tecnologias

- **React Native** com **Expo Runtime** (build nativo via Gradle)
- **TypeScript**
- **React Navigation** (Stack Navigator)
- **Expo Camera** (Câmera e QR Code)
- **Socket.io** (WebSocket)
- **Expo AV** (Áudio/Video)

## 🛠️ Preparação do Ambiente Android 7.1

> Execute os comandos em **PowerShell** numa janela nova (perfil de usuário comum, exceto onde indicado). O totem roda Android 7.1.2 (API 25), portanto mantemos `minSdkVersion 25` e compilamos com `compileSdk 35`.

### 1. Reduzir o caminho do projeto

Evite o limite de 260 caracteres do Windows. Abra o PowerShell **como administrador** e execute:

```powershell
subst X: "C:\Users\Gabriel\Documentos\Checkin-integracao"
# Para remover depois:
# subst X: /D
```

Passe a trabalhar em `X:\CheckInExpress\totem-microservices\totem-frontend`.

### 2. Habilitar caminhos longos (uma única vez, admin)

```powershell
New-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem" `
  -Name LongPathsEnabled -PropertyType DWord -Value 1 -Force
```

Reinicie a máquina após executar esse comando pela primeira vez.

### 3. Garantir Android SDKs instalados

```powershell
# Listar APIs disponíveis
Get-ChildItem "$env:LOCALAPPDATA\Android\Sdk\platforms" | Select-Object Name

# Listar pacotes instalados pelo sdkmanager
& "$env:LOCALAPPDATA\Android\Sdk\cmdline-tools\latest\bin\sdkmanager.bat" --list_installed

# Instalar (caso faltem) API 25 e 35 e ferramentas principais
& "$env:LOCALAPPDATA\Android\Sdk\cmdline-tools\latest\bin\sdkmanager.bat" `
  "platforms;android-25" "platforms;android-35" `
  "build-tools;35.0.0" "platform-tools"

# Aceitar licenças
& "$env:LOCALAPPDATA\Android\Sdk\cmdline-tools\latest\bin\sdkmanager.bat" --licenses
```

### 4. Variáveis de ambiente (perfil do usuário)

```powershell
$env:ANDROID_SDK_ROOT = "$env:LOCALAPPDATA\Android\Sdk"
$env:ANDROID_HOME     = "$env:LOCALAPPDATA\Android\Sdk"
[Environment]::SetEnvironmentVariable('ANDROID_SDK_ROOT',$env:ANDROID_SDK_ROOT,'User')
[Environment]::SetEnvironmentVariable('ANDROID_HOME',$env:ANDROID_HOME,'User')

$currentPath = [Environment]::GetEnvironmentVariable('Path','User')
$pathsToAdd = @(
  "$env:ANDROID_SDK_ROOT\platform-tools",
  "$env:ANDROID_SDK_ROOT\emulator",
  "$env:ANDROID_SDK_ROOT\cmdline-tools\latest\bin"
)
$updated = $pathsToAdd | Where-Object { $currentPath -notlike "*$_*" }
if ($updated) {
  $newPath = ($currentPath,($updated -join ';')) -join ';'
  [Environment]::SetEnvironmentVariable('Path',$newPath,'User')
}
```

Feche e reabra o Android Studio após ajustar as variáveis. Confirme em `android/local.properties`:

```
sdk.dir=C:\\Users\\Gabriel\\AppData\\Local\\Android\\Sdk
```

### 5. Validar JDK 17

```powershell
Get-Command java | Select-Object Source, Version
```

O campo `Source` deve apontar para o JDK 17 utilizado pelo Android Studio (`jbr-17`, Temurin ou Zulu). Ajuste em `File > Project Structure > Gradle Settings`.

### 6. Ferramentas ADB e drivers

- Instale os drivers USB do fabricante SUNMI (ou use `Google USB Driver` no SDK Manager).
- Ative a depuração USB no totem (`Settings > Developer options > USB debugging`).

Teste a conexão:

```powershell
adb kill-server
adb start-server
adb devices
```

O totem deve aparecer como `device`.

### 7. Instalar dependências do projeto

No diretório `totem-frontend` (preferencialmente no caminho encurtado):

```powershell
corepack enable
corepack prepare yarn@4.5.1 --activate
yarn install --check-files
```

### 8. Sequência de execução sem Expo Go

1. **Levantar Metro Bundler** (janela 1):
   ```powershell
   yarn start --reset-cache
   ```
2. **Build/instalação via Gradle** (janela 2):
   ```powershell
   cd android
   .\gradlew clean
   .\gradlew installDebug
   ```
3. **Verificar logs**:
   ```powershell
   adb logcat -s ReactNativeJS ReactNative VisionCamera TotemSession
   ```

Ao concluir, o app será instalado no totem físico conectado via USB.

## 📱 Telas Implementadas

### 1. **Tela de Boas-vindas**
- Logo do CheckIn Express
- Botão "Iniciar"
- Design limpo e moderno

### 2. **Tela de Escolha de Serviço**
- Check-in vs Check-out
- Botões com ícones e descrições
- Navegação intuitiva

### 3. **Tela de Escaneamento QR Code**
- Câmera em tempo real
- Quadro de escaneamento
- Botão de input manual (fallback)
- Controles de câmera

### 4. **Tela de Orientações Faciais** (Check-in)
- Instruções para posicionamento
- Dicas de iluminação
- Botão para iniciar captura

### 5. **Tela de Captura Facial** (Check-in)
- Câmera frontal
- Moldura de posicionamento
- Validação em tempo real

### 6. **Tela de Confirmação**
- Dados do hóspede
- Informações do hotel
- Status da operação

### 7. **Tela de Input Manual** (Fallback)
- Campo para número da reserva
- Validação de entrada
- Ajuda contextual

## 🏗️ Arquitetura

```
src/
├── components/          # Componentes reutilizáveis
├── navigation/          # Configuração de navegação
├── screens/            # Telas da aplicação
├── services/           # Serviços de API e WebSocket
├── types/              # Definições TypeScript
└── utils/              # Utilitários
```

## 🔌 Integração com Backend

### **API Services**
- **Session Service**: Gerenciamento de sessões
- **Validation Service**: Validação de QR Code e reservas
- **Facial Service**: Reconhecimento facial
- **Notification Service**: WebSocket e notificações

### **WebSocket Events**
- `totem:register` - Registro do totem
- `session:start` - Início de sessão
- `qr:validated` - Validação de QR Code
- `facial:validated` - Validação facial
- `session:complete` - Sessão concluída

## 🚀 Como Executar

### **Pré-requisitos**
- Node.js 20+
- Expo CLI
- Backend dos microsserviços rodando

### **Instalação**
```bash
cd totem-frontend
npm install
```

### **Executar**
```bash
# Desenvolvimento
npm start

# Android
npm run android

# iOS
npm run ios

# Web
npm run web
```

## 📋 Fluxo da Aplicação

### **Check-in:**
1. Boas-vindas → Escolha → QR Code → Reconhecimento Facial → Confirmação

### **Check-out:**
1. Boas-vindas → Escolha → QR Code → Confirmação

### **Fallback Manual:**
- Disponível em qualquer etapa de validação
- Input do número da reserva
- Mesmo fluxo de validação

## 🎨 Design System

### **Cores**
- **Primária**: #FF6B35 (Laranja)
- **Secundária**: #FFFFFF (Branco)
- **Texto**: #333333 (Cinza escuro)
- **Sucesso**: #4CAF50 (Verde)

### **Tipografia**
- **Títulos**: Bold, 18-28px
- **Subtítulos**: Regular, 14-16px
- **Corpo**: Regular, 14-16px

### **Componentes**
- **Botões**: Cantos arredondados, sombra
- **Cards**: Borda laranja à esquerda
- **Ícones**: Circulares com fundo laranja

## 🔧 Configuração

### **Variáveis de Ambiente**
```env
API_BASE_URL=http://localhost:8000
WEBSOCKET_URL=http://localhost:3004
TOTEM_ID=TOTEM_01
```

Crie um arquivo `.env.local` na raiz de `totem-frontend` (ou ajuste via `config-api-url.ps1`) com:

```env
EXPO_PUBLIC_API_BASE_URL=http://localhost:8000
EXPO_PUBLIC_SESSION_SERVICE_URL=http://localhost:8000
EXPO_PUBLIC_WEBSOCKET_URL=http://localhost:8000
```

> Atualize `http://localhost` para o IP da sua máquina quando o totem estiver na mesma rede (ex.: `http://192.168.0.120:8000`).

### **URLs dos Microsserviços**
- **API Gateway**: http://localhost:8000
- **Session Service**: http://localhost:3001
- **Validation Service**: http://localhost:3002
- **Facial Service**: http://localhost:3003
- **Notification Service**: http://localhost:3004

## 📱 Funcionalidades

### **✅ Implementadas**
- ✅ Navegação entre telas
- ✅ Escaneamento de QR Code
- ✅ Input manual de reserva
- ✅ Interface de reconhecimento facial
- ✅ Exibição de dados do hóspede
- ✅ Integração com WebSocket
- ✅ Validação de formulários

### **🔄 Em Desenvolvimento**
- 🔄 Integração real com microsserviços
- 🔄 Validação facial com Azure Face API
- 🔄 Persistência de dados local
- 🔄 Tratamento de erros avançado

## 🐛 Troubleshooting

### **Problemas Comuns**
1. **Câmera não funciona**: Verificar permissões
2. **WebSocket não conecta**: Verificar se o backend está rodando
3. **QR Code não escaneia**: Verificar iluminação e foco

### **Logs**
- Console logs para debug
- WebSocket events no console
- Erros de API em alertas

## 📄 Licença

Proprietário - CheckIn Express
