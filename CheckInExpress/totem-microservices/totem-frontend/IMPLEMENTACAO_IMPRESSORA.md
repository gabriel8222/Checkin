# 🖨️ Implementação de Impressora Térmica - Passo a Passo

## ✅ O que foi implementado

1. **Módulo Nativo Android** (`ThermalPrinterModule.kt`)
   - Classe Kotlin que expõe métodos de impressão para React Native
   - Suporta impressão via Android Print Service
   - Tenta acesso direto via USB Serial para impressora integrada

2. **Package React Native** (`ThermalPrinterPackage.kt`)
   - Registra o módulo no React Native

3. **Integração no MainApplication**
   - Módulo registrado para uso no app

4. **Serviço JavaScript Atualizado**
   - `printService` agora detecta e usa o módulo nativo `ThermalPrinter`

## 🔧 Como fazer funcionar

### Passo 1: Rebuild do App Android

Como adicionamos código nativo (Kotlin), é necessário fazer rebuild completo:

```powershell
cd totem-microservices\totem-frontend

# Limpar tudo
Remove-Item -Recurse -Force android\app\build -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force android\.gradle -ErrorAction SilentlyContinue

# Rebuild completo
npx expo prebuild --clean

# Compilar e instalar no dispositivo
npx expo run:android
```

### Passo 2: Verificar se o módulo foi carregado

Após iniciar o app, verifique nos logs se o módulo está disponível:

```javascript
// No console do app, você deve ver:
[PrintService] Módulos disponíveis: [..., 'ThermalPrinter', ...]
```

### Passo 3: Testar impressão

1. Execute o fluxo de checkout
2. Clique em "Imprimir Nota Fiscal"
3. O Android abrirá o diálogo de impressão
4. Selecione a impressora térmica integrada
5. Confirme a impressão

## 📱 Configuração da Impressora no Android

### Opção A: Impressora já configurada no sistema
Se a impressora térmica do totem já está configurada no Android:
- O diálogo de impressão mostrará a impressora
- Basta selecionar e imprimir

### Opção B: Configurar impressora manualmente
1. Acesse **Configurações > Dispositivos conectados > Impressoras**
2. Adicione a impressora térmica integrada
3. Selecione o driver apropriado (geralmente "Generic ESC/POS" ou driver do fabricante)

### Opção C: USB Serial (para acesso direto)
Se a impressora está conectada via USB Serial (`/dev/ttyUSB0`):
- O módulo tenta automaticamente acessar via USB Serial
- **Nota:** Pode requerer permissões root ou acesso específico

## 🔍 Solução de Problemas

### Módulo não aparece nos NativeModules
**Sintoma:** Log mostra `Módulo ThermalPrinter não encontrado`

**Solução:**
1. Verifique se o rebuild foi feito corretamente:
   ```powershell
   npx expo run:android --no-build-cache
   ```
2. Verifique se há erros de compilação no Kotlin
3. Limpe cache do Metro:
   ```powershell
   npx expo start --clear
   ```

### Erro de compilação Kotlin
**Sintoma:** Erro ao compilar `ThermalPrinterModule.kt`

**Solução:**
1. Verifique se o Kotlin está configurado no `build.gradle`
2. Verifique se todas as dependências estão instaladas
3. Tente sincronizar o projeto Android no Android Studio

### Impressão não aparece
**Sintoma:** Nenhum diálogo de impressão aparece

**Solução:**
1. Verifique se há erros nos logs do console
2. Tente imprimir um texto simples primeiro
3. Verifique permissões no AndroidManifest.xml

### Impressora não aparece no diálogo
**Sintoma:** Diálogo aparece mas não mostra a impressora térmica

**Solução:**
1. Configure a impressora nas Configurações do Android
2. Instale o driver da impressora (se fornecido pelo fabricante)
3. Verifique se a impressora está ligada e conectada

## 📋 Arquivos Criados

1. `android/app/src/main/java/com/checkinexpress/totem/ThermalPrinterModule.kt`
   - Módulo nativo principal

2. `android/app/src/main/java/com/checkinexpress/totem/ThermalPrinterPackage.kt`
   - Package para registro do módulo

3. `android/app/src/main/java/com/checkinexpress/totem/MainApplication.kt`
   - Atualizado para incluir o ThermalPrinterPackage

4. `src/services/api.ts`
   - Atualizado para usar o módulo nativo

## 🚀 Próximos Passos

Se a impressão via Android Print Service não funcionar diretamente, considere:

1. **SDK do Fabricante**
   - Verificar se o totem K2 tem SDK disponível
   - Integrar SDK específico no módulo nativo

2. **Acesso USB Serial Direto**
   - Implementar acesso direto via `/dev/ttyUSB0`
   - Pode requerer permissões especiais

3. **Driver Customizado**
   - Criar driver Android para a impressora específica
   - Mais complexo, mas mais controle

## 📝 Notas Importantes

- **Rebuild obrigatório:** Qualquer mudança em código nativo requer rebuild completo
- **Permissões:** Verifique se todas as permissões estão no AndroidManifest.xml
- **Teste no dispositivo:** Módulos nativos não funcionam no Expo Go, apenas em build nativo
- **Logs:** Use `adb logcat` para ver logs detalhados do Android

## ✅ Status Atual

✅ Módulo nativo criado e registrado  
✅ Integração JavaScript implementada  
✅ Android Print Service configurado  
⏳ Aguardando rebuild e teste no dispositivo físico  

