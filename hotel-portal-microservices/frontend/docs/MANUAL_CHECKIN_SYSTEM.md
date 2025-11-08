# Sistema de Check-in Manual

## 📱 Visão Geral

Sistema completo de check-in/check-out manual para hotéis com reconhecimento facial, QR Code e impressão de cartões de hospedagem.

## 🎯 Funcionalidades

### ✅ Check-in
1. **Escaneamento de QR Code** gerado pelo app móvel
2. **Reconhecimento facial** via Azure Face API
3. **Validação da reserva** e elegibilidade
4. **Impressão do cartão de hospedagem**
5. **Atualização do status** da reserva

### ✅ Check-out
1. **Escaneamento de QR Code** do hóspede
2. **Verificação facial** comparando com dados cadastrados
3. **Cálculo de consumo** adicional
4. **Impressão do recibo** de check-out
5. **Atualização do status** da reserva

## 🏗️ Arquitetura

### Componentes Principais

```
📁 manual-checkin/
├── 📄 page.tsx                    # Página principal
├── 📁 components/checkin/
│   ├── 📄 QRCodeScanner.tsx       # Scanner de QR Code
│   └── 📄 FaceRecognition.tsx     # Reconhecimento facial
└── 📁 services/
    ├── 📄 bookingService.ts       # Gestão de reservas
    ├── 📄 faceRecognitionService.ts # Azure Face API
    ├── 📄 qrCodeService.ts        # Scanner QR Code
    └── 📄 cardPrintingService.ts  # Impressão de cartões
```

## 🔄 Fluxo de Check-in

### 1. Início do Processo
- Usuário clica em "Check-in" ou "Check-out"
- Sistema abre scanner de QR Code

### 2. Escaneamento QR Code
- Scanner acessa câmera traseira
- Lê QR Code gerado pelo app móvel
- Extrai dados: `bookingId`, `guestId`, `timestamp`, `type`

### 3. Busca da Reserva
- Sistema busca dados da reserva por `bookingId`
- Valida elegibilidade (status, datas, etc.)
- Exibe informações do hóspede

### 4. Reconhecimento Facial
- Acessa câmera frontal
- Captura foto do hóspede
- Envia para Azure Face API
- Retorna `faceId` único

### 5. Processamento
- **Check-in**: Atualiza status + imprime cartão
- **Check-out**: Verifica face + calcula consumo + imprime recibo

### 6. Conclusão
- Confirmação visual
- Notificação de sucesso
- Opção de novo processo

## 🔧 Configuração

### Variáveis de Ambiente

```env
# Azure Face API
NEXT_PUBLIC_AZURE_FACE_ENDPOINT=https://your-face-api.cognitiveservices.azure.com
NEXT_PUBLIC_AZURE_FACE_KEY=your-azure-face-api-key

# Impressora de Cartões
NEXT_PUBLIC_CARD_PRINTER_ENDPOINT=http://localhost:8080

# API Base
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api/v1
```

### Dependências

```json
{
  "dependencies": {
    "@azure/cognitiveservices-face": "^5.0.0",
    "jsqr": "^1.4.0",
    "qrcode": "^1.5.3"
  }
}
```

## 📊 Estados do Processo

### Process Steps
- `scan`: Escaneamento QR Code
- `face_recognition`: Reconhecimento facial
- `processing`: Processamento e impressão
- `complete`: Concluído

### Process Types
- `checkin`: Processo de entrada
- `checkout`: Processo de saída

## 🎨 Interface

### Design Responsivo
- **Desktop**: Layout completo com todas as informações
- **Tablet**: Adaptável para diferentes tamanhos
- **Mobile**: Interface otimizada para touch

### Estados Visuais
- **Loading**: Spinners e indicadores de progresso
- **Success**: Confirmação verde com ícones
- **Error**: Alertas vermelhos com mensagens claras
- **Processing**: Status intermediários

## 🔒 Segurança

### Validações
- ✅ QR Code com timestamp (expira em 30min)
- ✅ Verificação facial com confiança > 70%
- ✅ Validação de datas de check-in/out
- ✅ Verificação de status da reserva

### Permissões
- ✅ Acesso à câmera (front e back)
- ✅ Validação de usuário autenticado
- ✅ Logs de auditoria

## 🖨️ Impressão

### Cartão de Hospedagem
```typescript
interface CardData {
  guest: GuestData;
  cardNumber: string;
  validUntil: string;
  accessLevel: 'guest';
}
```

### Recibo de Check-out
```typescript
interface ReceiptData {
  guest: GuestData;
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  consumption: number;
  items: Array<{description: string, amount: number}>;
}
```

## 🚀 APIs Integradas

### Azure Face API
- **Detect**: Detecta faces em imagem
- **Verify**: Compara duas faces
- **Model**: recognition_04 (mais preciso)

### Booking Service
- **GET** `/bookings/{id}`: Busca reserva
- **POST** `/bookings/{id}/checkin`: Realiza check-in
- **POST** `/bookings/{id}/checkout`: Realiza check-out

### Card Printing Service
- **POST** `/print/card`: Imprime cartão
- **POST** `/print/receipt`: Imprime recibo
- **GET** `/status`: Status da impressora

## 🐛 Tratamento de Erros

### Cenários de Erro
1. **Câmera indisponível**: Permissão negada ou hardware
2. **QR Code inválido**: Formato incorreto ou expirado
3. **Face não detectada**: Iluminação ou posicionamento
4. **Reserva inválida**: Status, datas ou dados incorretos
5. **Impressora offline**: Hardware ou conexão
6. **API indisponível**: Azure Face API ou backend

### Recuperação
- ✅ Retry automático para APIs
- ✅ Fallback para entrada manual
- ✅ Mensagens claras de erro
- ✅ Logs detalhados para debug

## 📱 Compatibilidade

### Navegadores
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

### Dispositivos
- ✅ Desktop com webcam
- ✅ Laptop com câmera integrada
- ✅ Tablet com câmera
- ✅ Smartphone (modo desktop)

## 🔄 Integração com App Móvel

### QR Code Format
```json
{
  "bookingId": "booking-123",
  "guestId": "guest-456",
  "timestamp": 1699123456789,
  "type": "checkin"
}
```

### Fluxo Completo
1. **App Móvel**: Hóspede faz reserva + reconhecimento facial
2. **QR Code**: App gera código com dados da reserva
3. **Portal Web**: Lê QR + valida face + processa
4. **Totem**: Alternativa física com mesmo fluxo

## 📈 Métricas e Analytics

### Dados Coletados
- Tempo médio de check-in/out
- Taxa de sucesso do reconhecimento facial
- Erros mais comuns
- Uso por horário/período

### Dashboard
- Gráficos de performance
- Relatórios de uso
- Alertas de sistema
- Logs de auditoria

## 🚀 Próximas Melhorias

### Funcionalidades
- [ ] Suporte a múltiplas faces por reserva
- [ ] Integração com sistema de chaves digitais
- [ ] Notificações push para hóspedes
- [ ] Backup de impressão em PDF

### Performance
- [ ] Cache de dados de reserva
- [ ] Compressão de imagens
- [ ] Otimização de rede
- [ ] PWA para funcionamento offline

### UX/UI
- [ ] Modo escuro completo
- [ ] Animações mais fluidas
- [ ] Feedback háptico
- [ ] Suporte a múltiplos idiomas

---

**Desenvolvido com ❤️ para CheckIn Express Hotel Portal**

## 🎯 Resumo Técnico

O sistema de check-in manual implementa um fluxo completo e seguro para entrada e saída de hóspedes, integrando:

- **QR Code Scanner**: Leitura automática de códigos do app móvel
- **Azure Face API**: Reconhecimento facial preciso e seguro
- **Card Printing**: Impressão automática de cartões e recibos
- **Booking Management**: Gestão completa de reservas
- **Error Handling**: Tratamento robusto de erros e fallbacks

Tudo isso com uma interface moderna, responsiva e intuitiva que funciona em qualquer dispositivo com câmera.






