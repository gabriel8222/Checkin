# 🖨️ Como Imprimir na InnerPrinter via Bluetooth

## ⚠️ LIMITAÇÃO IMPORTANTE

**Impressoras térmicas Bluetooth Classic (SPP) como InnerPrinter NÃO aparecem na lista de compartilhamento padrão do Android.**

Elas usam **Serial Port Profile (SPP)** que requer comunicação direta via módulos nativos, **não disponíveis no Expo Go**.

## 🔧 Soluções Disponíveis

### Opção 1: Usar App "RawBT" (RECOMENDADO para Expo Go)

**RawBT** é um app Android que faz a ponte entre compartilhamento e impressoras térmicas Bluetooth.

1. **Instale o RawBT** na Google Play Store no totem
2. **Configure InnerPrinter no RawBT:**
   - Abra o RawBT
   - Vá em Configurações
   - Selecione "Bluetooth"
   - Procure e conecte à InnerPrinter
3. **No app, clique em "Imprimir Nota Fiscal"**
4. **Selecione "RawBT"** no diálogo de compartilhamento
5. **O RawBT enviará automaticamente para InnerPrinter!**

### Opção 2: Criar Build Customizado (Para produção)

Para comunicação direta sem apps intermediários, é necessário:

1. **Gerar build customizado do Expo (não Expo Go):**
   ```bash
   npx expo prebuild
   npx expo run:android
   ```

2. **Instalar biblioteca nativa de Bluetooth:**
   ```bash
   npm install react-native-bluetooth-serial-next
   # ou
   npm install @react-native-bluetooth-classic
   ```

3. **Implementar conexão SPP direta:**
   - Conectar via Bluetooth Classic (SPP)
   - Enviar comandos ESC/POS diretamente
   - Não requer apps intermediários

### Opção 3: Usar Android Print Service (Se disponível)

Alguns modelos de impressoras térmicas podem ser configuradas no Android Print Service:

1. Vá em **Configurações > Dispositivos conectados > Impressoras**
2. Procure por InnerPrinter ou adicione manualmente
3. Se configurada, aparecerá no diálogo de impressão do Android

## 📝 Como Funciona Atualmente (Expo Go)

1. **Gera arquivo .txt** com comandos ESC/POS
2. **Abre diálogo de compartilhamento** do Android
3. **Você seleciona "RawBT"** (se instalado)
4. **RawBT envia para InnerPrinter** automaticamente

## 🚀 Teste Rápido com RawBT

1. Instale RawBT no totem
2. Configure InnerPrinter no RawBT
3. Execute checkout no app
4. Clique em "Imprimir Nota Fiscal"
5. Selecione "RawBT" no diálogo
6. ✅ Impressão automática!

## 🔍 Debug

Se não funcionar:
- Verifique se InnerPrinter está ligada e emparelhada
- Confirme que RawBT está instalado e configurado
- Verifique logs: `[PrintService] Arquivo ESC/POS criado`
- Teste envio manual via RawBT primeiro

## ⚙️ Para Produção (Recomendado)

**Para produção, recomendo criar um build customizado com módulo nativo de Bluetooth SPP**, eliminando a necessidade de apps intermediários como RawBT.

