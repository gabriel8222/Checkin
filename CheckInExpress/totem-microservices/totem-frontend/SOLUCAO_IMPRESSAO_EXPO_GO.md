# 🖨️ Solução Definitiva para Impressão no Expo Go

## ⚠️ Problema Real

O compartilhamento Bluetooth **PADRÃO do Android NÃO funciona** para impressoras térmicas Bluetooth Classic (SPP) como InnerPrinter.

### Por quê?

- Impressoras térmicas usam **Bluetooth Classic (SPP - Serial Port Profile)**
- O compartilhamento padrão do Android só mostra dispositivos para **transferência de arquivos**
- Impressoras térmicas não aparecem nessa lista
- **Não há solução nativa no Expo Go** sem módulos nativos

## ✅ Solução: App RawBT

O **RawBT** é um app Android gratuito que faz a ponte entre compartilhamento e impressoras térmicas Bluetooth.

### Passo a Passo:

1. **Instalar RawBT:**
   - Abra a **Google Play Store** no totem
   - Procure por **"RawBT"** (por Alex Dyatlov)
   - Instale o app

2. **Configurar InnerPrinter no RawBT:**
   - Abra o app **RawBT**
   - Toque no menu (☰) ou vá em **"Settings"** ou **"Configurações"**
   - Vá em **"Printer"** ou **"Impressora"**
   - Selecione **"Bluetooth"**
   - Procure e selecione **"InnerPrinter"** na lista
   - Teste a conexão (geralmente tem botão "Test Print" ou "Imprimir Teste")

3. **No seu app (Expo Go):**
   - Execute checkout
   - Clique em **"Imprimir Nota Fiscal"**
   - No diálogo de compartilhamento, **procure por "RawBT"**
   - Selecione **"RawBT"**
   - ✅ O RawBT enviará automaticamente para InnerPrinter!

## 📱 Alternativas

### Opção 2: Outros Apps de Impressão Térmica

Existem outros apps similares ao RawBT:
- **Simple Bluetooth Printer** (alguns modelos)
- Apps específicos do fabricante da InnerPrinter (se disponível)

### Opção 3: Build Customizado (Produção)

Para produção sem apps intermediários:

```bash
# 1. Criar build customizado
npx expo prebuild

# 2. Instalar biblioteca Bluetooth SPP
npm install react-native-bluetooth-serial-next

# 3. Implementar conexão direta
# (requer código nativo)
```

## 🧪 Teste Rápido

1. ✅ Instale RawBT
2. ✅ Configure InnerPrinter no RawBT
3. ✅ Teste impressão de teste no RawBT (para confirmar conexão)
4. ✅ Use o app Expo Go e imprima
5. ✅ Selecione RawBT no diálogo

## ⚠️ Se RawBT não aparecer no diálogo

- Verifique se RawBT está instalado
- Reinicie o app Expo Go
- Verifique permissões de arquivo no Android
- Tente desinstalar e reinstalar RawBT

## 📝 Status Atual

✅ **App gera arquivo .txt com comandos ESC/POS**  
✅ **Abre diálogo de compartilhamento**  
⚠️ **Usuário deve selecionar RawBT** (não funciona com Bluetooth padrão)  
✅ **RawBT envia para InnerPrinter automaticamente**

## 🎯 Para Produção

**Recomendo criar build customizado** com módulo nativo Bluetooth SPP para comunicação direta, eliminando a necessidade de apps intermediários.

