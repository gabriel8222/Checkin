# 🖨️ Implementação de Impressão Térmica

## Status
✅ Serviço de impressão implementado  
✅ Módulo nativo Android criado (`ThermalPrinterModule.kt`)  
✅ Android Print Service configurado  
⏳ Aguardando rebuild do app para testar no dispositivo

## Como Funciona

O serviço de impressão tenta usar múltiplos métodos:

1. **Módulo Nativo Android** (preferencial)
   - Procura por módulos nativos comuns em totens:
     - `SunmiPrinter`
     - `K2Printer`
     - `ThermalPrinter`
     - `EscPosPrinter`
     - `AndroidPrintService`

2. **Android Print Service** (fallback)
   - Usa o sistema de impressão padrão do Android

3. **Comandos ESC/POS**
   - Formata o recibo em comandos ESC/POS padrão
   - Compatível com impressoras térmicas integradas

## Próximos Passos para Integração Completa

### Opção 1: SDK do Fabricante
Se o totem K2-MINI-TERMINAL-F4502W tiver SDK disponível:
1. Adicionar o SDK ao projeto Android
2. Criar módulo nativo React Native
3. Implementar bridge para o serviço de impressão

### Opção 2: Módulo Nativo Customizado
Criar módulo nativo React Native que:
1. Acessa a impressora via `/dev/ttyUSB0` ou interface nativa
2. Envia comandos ESC/POS diretamente
3. Expõe método `printText(text: string)` via bridge

### ✅ Opção 3: Android Print Service (IMPLEMENTADO)
**Status:** ✅ Implementado em `ThermalPrinterModule.kt`

O módulo nativo agora:
1. ✅ Detecta e usa Android Print Service
2. ✅ Converte comandos ESC/POS para HTML formatado
3. ✅ Usa API Android Print nativa
4. ✅ Tenta acesso direto via USB Serial como fallback

**Para usar:**
1. Rebuild o app: `npx expo prebuild --clean && npx expo run:android`
2. O módulo será automaticamente detectado pelo `printService`
3. Ao imprimir, o Android abrirá o diálogo de impressão
4. Selecione a impressora térmica integrada

Veja `IMPLEMENTACAO_IMPRESSORA.md` para instruções detalhadas.

## Formato do Recibo

O recibo é formatado em comandos ESC/POS e inclui:
- Cabeçalho com nome do hotel
- Informações do hóspede e reserva
- Lista detalhada de consumos
- Resumo financeiro (subtotal, impostos, taxas, descontos)
- Total destacado
- Rodapé com mensagem de agradecimento

## Teste

Para testar a impressão:
1. Execute checkout no app
2. Clique em "Imprimir Nota Fiscal"
3. Verifique os logs no console para ver qual método foi usado
4. Se não houver módulo nativo, o texto ESC/POS será retornado nos logs

## Notas

- O texto ESC/POS está sendo gerado corretamente
- Falta apenas a integração com o hardware nativo
- Consulte o manual do totem K2 para SDK ou interface de impressão

