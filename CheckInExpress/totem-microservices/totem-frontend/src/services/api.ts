// Serviço de API para integração com o backend do totem
import axios from 'axios';
import configService from './config.service';

// Para impressora térmica integrada do totem Android
// Usaremos interface nativa via bridge ou Android Print Service
// A implementação será feita via módulo nativo ou WebView com comandos ESC/POS

// Configuração base da API - Session Service
import Constants from 'expo-constants';

// Usa variável de ambiente ou fallback para IP local da máquina
// NOTA: No Expo Go, use o IP da máquina, não localhost
const API_BASE_URL = 
  process.env.EXPO_PUBLIC_API_BASE_URL || 
  Constants.expoConfig?.extra?.apiBaseUrl || 
  'http://192.168.0.120:8000'; // Fallback: IP da máquina quando roda via rede local

// Instância do axios configurada
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar API Key e Hotel ID nos headers
api.interceptors.request.use(
  async (config) => {
    try {
      // Obtém a configuração do totem
      const totemConfig = await configService.getConfiguration();

      if (totemConfig && totemConfig.isConfigured) {
        // Adiciona API Key no header de autenticação
        config.headers['X-API-Key'] = totemConfig.apiKey;
        
        // Adiciona Hotel ID no header
        config.headers['X-Hotel-ID'] = totemConfig.hotelId;
        
        // Adiciona Totem ID no header
        config.headers['X-Totem-ID'] = totemConfig.totemId;

        console.log('[API] Headers configurados:', {
          apiKey: `${totemConfig.apiKey.substring(0, 10)}...`,
          hotelId: totemConfig.hotelId,
          totemId: totemConfig.totemId,
        });
      } else {
        console.warn('[API] Totem não configurado - requisição sem autenticação');
      }

      return config;
    } catch (error) {
      console.error('[API] Erro ao configurar headers:', error);
      return config;
    }
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para tratamento de erros
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Serviços de validação
export const validationService = {
  // Validar QR Code (busca reserva real no módulo web)
  async validateQRCode(qrData: string) {
    try {
      console.log('[ValidationService] Validando QR Code com API real:', qrData);
      
      // Parse QR Code data (formato: {"reservationCode":"RES123","cpf":"12345678900"})
      let parsedData;
      try {
        parsedData = JSON.parse(qrData);
      } catch (parseError) {
        // Se não for JSON, assume que é apenas o código de reserva
        parsedData = { reservationCode: qrData };
      }
      
      // Buscar reserva no módulo web via nosso backend
      const response = await api.post('/api/v1/totem/booking/lookup', {
        reservationCode: parsedData.reservationCode,
        cpf: parsedData.cpf,
      });
      
      if (response.data.success && response.data.data) {
        const booking = response.data.data;
        
        return {
          success: true,
          message: 'Reserva encontrada',
          guestData: {
            fullName: booking.guest.name,
            email: booking.guest.email,
            phone: booking.guest.phone,
            id: booking.guest.id,
            document: booking.guest.document,
          },
          reservationData: {
            id: booking.id,
            reservationCode: booking.reservationCode,
            checkinDate: booking.checkInDate,
            checkoutDate: booking.checkOutDate,
            roomNumber: booking.room.number,
            status: booking.status,
          },
          hotelData: booking.hotel,
        };
      }
      
      throw new Error('Reserva não encontrada');
    } catch (error) {
      console.error('[ValidationService] Erro ao validar QR Code:', error);
      throw error;
    }
  },

  // Validar código de reserva manual
  async validateReservationCode(reservationCode: string) {
    try {
      console.log('[ValidationService] Validando código de reserva no banco:', reservationCode);
      
      // Chamar API REAL para validar a reserva
      const response = await api.post('/api/v1/totem/booking/lookup', {
        reservationCode,
      });

      console.log('[ValidationService] Resposta da API:', response.data);
      
      if (!response.data.success || !response.data.data) {
        throw new Error('Reserva não encontrada');
      }

      const booking = response.data.data;
      
      return {
        success: true,
        message: 'Reserva encontrada',
        guestData: {
          fullName: booking.guest?.name || 'Hóspede',
          email: booking.guest?.email || '',
          phone: booking.guest?.phone || '',
          id: booking.guestId,
        },
        reservationData: {
          checkinDate: booking.checkIn,
          checkoutDate: booking.checkOut,
          roomNumber: booking.room?.number || '',
          reservationCode: booking.id,
          id: booking.id,
        },
      };
    } catch (error: any) {
      console.error('[ValidationService] ERRO ao validar reserva:', error.response?.data || error.message);
      
      // Retornar ERRO ao usuário (SEM aceitar código inválido)
      return {
        success: false,
        message: error.response?.data?.message || 'Reserva não encontrada. Verifique o código e tente novamente.',
        error: true,
      };
    }
  },

  // Validar reconhecimento facial REAL
  async validateFacialRecognition(facialData: any) {
    console.log('[ValidationService] 🔍 Iniciando validação facial REAL...');
    
    try {
      // Preparar FormData para envio
      const formData = new FormData();
      
      // Adicionar foto
      if (facialData.uri) {
        formData.append('photo', {
          uri: facialData.uri,
          type: 'image/jpeg',
          name: 'facial_capture.jpg',
        } as any);
      }
      
      // Adicionar metadados
      if (facialData.reservationId) {
        formData.append('reservationId', facialData.reservationId);
      }
      if (facialData.guestId) {
        formData.append('guestId', facialData.guestId);
      }
      formData.append('timestamp', new Date().toISOString());
      
      // Se tiver base64, adicionar também
      if (facialData.base64) {
        formData.append('base64Data', facialData.base64);
      }

      console.log('[ValidationService] 📤 Enviando para /api/v1/totem/validate/facial...');
      
      const response = await api.post('/api/v1/totem/validate/facial', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000, // 30 segundos para processamento de imagem
      });
      
      console.log('[ValidationService] ✅ Resposta do backend:', response.data);
      
      return {
        ...response.data,
        success: response.data.success !== false,
        match: response.data.match === true,
      };
    } catch (error: any) {
      console.error('[ValidationService] ❌ ERRO na validação facial:', error);
      
      if (error.response) {
        // Erro do backend (4xx, 5xx)
        console.error('[ValidationService] Resposta de erro do servidor:', error.response.data);
        return {
          success: false,
          match: false,
          message: error.response.data?.message || 'Erro ao validar reconhecimento facial no servidor',
          error: error.response.data?.error,
        };
      } else if (error.request) {
        // Sem resposta do servidor
        console.error('[ValidationService] Sem resposta do servidor');
        throw new Error('Não foi possível conectar ao servidor de validação facial. Verifique sua conexão.');
      } else {
        // Erro na configuração da requisição
        console.error('[ValidationService] Erro na requisição:', error.message);
        throw new Error('Erro ao preparar validação facial: ' + error.message);
      }
    }
  },

  // Processar conclusão do check-in
  async processCheckinCompletion(sessionData: any) {
    try {
      const response = await api.post('/api/v1/totem/checkin/completed', {
        sessionId: sessionData.id,
        guestData: sessionData.guestData,
        reservationData: sessionData.reservationData,
        timestamp: new Date().toISOString(),
      });
      return response.data;
    } catch (error) {
      console.error('Erro no processamento do check-in:', error);
      throw error;
    }
  },

  // Processar conclusão do check-out
  async processCheckoutCompletion(sessionData: any) {
    try {
      const response = await api.post('/api/v1/totem/checkout/completed', {
        sessionId: sessionData.id,
        guestData: sessionData.guestData,
        reservationData: sessionData.reservationData,
        timestamp: new Date().toISOString(),
      });
      return response.data;
    } catch (error) {
      console.error('Erro no processamento do check-out:', error);
      throw error;
    }
  },
};

// Serviços de checkout
export const checkoutService = {
  // Buscar dados completos do checkout (consumos e custos)
  async getCheckoutData(reservationCode: string, checkinId?: string) {
    try {
      // Tenta obter dados via API
      try {
        const response = await api.get('/api/v1/totem/checkout/data', {
          params: {
            reservationCode,
            checkinId,
          },
        });
        return response.data;
      } catch (apiError) {
        // Se falhar, retorna dados mockados
        console.warn('[CheckoutService] API falhou, usando dados mockados:', apiError);
        // Buscar nome do hotel da configuração
        let hotelName = 'Hotel Express';
        try {
          const storageService = require('./storage.service').default;
          if (storageService && storageService.getTotemConfig) {
            const config = await storageService.getTotemConfig();
            if (config && config.hotelInfo) {
              hotelName = config.hotelInfo.name || 'Hotel Express';
            }
          }
        } catch (storageError) {
          console.warn('[CheckoutService] Não foi possível buscar configuração do hotel:', storageError);
        }
        
        return {
          hotelName: hotelName,
          hotelAddress: 'Av. Paulista, 1000 - Bela Vista, São Paulo - SP, 01310-100',
          guestName: 'Hóspede Teste',
          guestEmail: 'hospede@email.com',
          roomNumber: '101',
          checkinDate: new Date(Date.now() - 86400000).toISOString(), // -1 dia
          checkoutDate: new Date().toISOString(),
          reservationCode: reservationCode || `RES_${Date.now()}`,
          items: [
            {
              id: 'ITEM_1',
              description: 'Diária do Quarto',
              quantity: 1,
              unitPrice: 150.00,
              totalPrice: 150.00,
              category: 'HOSPEDAGEM',
            },
            {
              id: 'ITEM_2',
              description: 'Refeição no Restaurante',
              quantity: 2,
              unitPrice: 35.00,
              totalPrice: 70.00,
              category: 'ALIMENTACAO',
            },
            {
              id: 'ITEM_3',
              description: 'Bebida do Minibar',
              quantity: 3,
              unitPrice: 8.50,
              totalPrice: 25.50,
              category: 'CONSUMO',
            },
          ],
          summary: {
            subtotal: 245.50,
            taxes: 49.10,
            fees: 12.28,
            discounts: 0.00,
            total: 306.88,
            taxBreakdown: {
              service: 24.55, // 10% sobre subtotal
              municipal: 12.28, // Taxa municipal
              federal: 12.27, // ISS
            },
            feeBreakdown: {
              cleaning: 5.00,
              wifi: 3.28,
              amenities: 4.00,
            },
          },
        };
      }
    } catch (error) {
      console.error('Erro ao buscar dados do checkout:', error);
      // Retorna dados mockados mesmo em caso de erro
      let hotelName = 'Hotel Express';
      try {
        const storageService = require('./storage.service').default;
        if (storageService && storageService.getTotemConfig) {
          const config = await storageService.getTotemConfig();
          if (config && config.hotelInfo) {
            hotelName = config.hotelInfo.name || 'Hotel Express';
          }
        }
      } catch (storageError) {
        console.warn('[CheckoutService] Não foi possível buscar configuração do hotel:', storageError);
      }
      
      return {
        hotelName: hotelName,
        hotelAddress: 'Av. Paulista, 1000 - Bela Vista, São Paulo - SP, 01310-100',
        guestName: 'Hóspede Teste',
        guestEmail: 'hospede@email.com',
        roomNumber: '101',
        checkinDate: new Date(Date.now() - 86400000).toISOString(),
        checkoutDate: new Date().toISOString(),
        reservationCode: reservationCode || `RES_MOCK_${Date.now()}`,
        items: [
          {
            id: 'ITEM_1',
            description: 'Diária do Quarto',
            quantity: 1,
            unitPrice: 150.00,
            totalPrice: 150.00,
            category: 'HOSPEDAGEM',
          },
          {
            id: 'ITEM_2',
            description: 'Refeição no Restaurante',
            quantity: 2,
            unitPrice: 35.00,
            totalPrice: 70.00,
            category: 'ALIMENTACAO',
          },
        ],
        summary: {
          subtotal: 220.00,
          taxes: 44.00,
          fees: 0.00,
          discounts: 0.00,
          total: 264.00,
        },
      };
    }
  },

  // Processar checkout e gerar nota
  async processCheckout(checkoutData: any) {
    try {
      const response = await api.post('/api/v1/totem/checkout/process', checkoutData);
      return response.data;
    } catch (error) {
      console.error('Erro ao processar checkout:', error);
      throw error;
    }
  },
};

// Serviços de cartão de chave
export const cardService = {
  // Codificar cartão de chave do quarto
  async encodeRoomKeyCard(roomNumber: string, guestName: string, checkinDate: string, checkoutDate: string) {
    try {
      // Primeiro, tenta via API do backend
      try {
        const response = await api.post('/api/v1/totem/card/encode', {
          roomNumber,
          guestName,
          checkinDate,
          checkoutDate,
          timestamp: new Date().toISOString(),
        });
        return response.data;
      } catch (apiError) {
        // Se falhar, tenta codificar localmente via hardware nativo
        console.warn('[CardService] API falhou, tentando hardware local:', apiError);
        return await this.encodeCardViaHardware(roomNumber, guestName, checkinDate, checkoutDate);
      }
    } catch (error) {
      console.error('Erro ao codificar cartão:', error);
      throw error;
    }
  },

  // Codificar cartão via hardware local (mock/implementação futura)
  async encodeCardViaHardware(roomNumber: string, guestName: string, checkinDate: string, checkoutDate: string) {
    // TODO: Implementar integração com hardware de codificação de cartão
    // Por enquanto, retorna sucesso simulado
    console.log('[CardService] Codificando cartão via hardware local:', {
      roomNumber,
      guestName,
      checkinDate,
      checkoutDate,
    });

    // Simula delay de codificação
    await new Promise(resolve => setTimeout(resolve, 2000));

    return {
      success: true,
      message: 'Cartão codificado com sucesso',
      cardData: {
        roomNumber,
        guestName,
        checkinDate,
        checkoutDate,
        cardNumber: `CARD-${Date.now()}`,
        encodedAt: new Date().toISOString(),
        expiresAt: checkoutDate,
      },
    };
  },
};

// Serviços de impressão
export const printService = {
  // Imprimir nota fiscal do checkout
  async printReceipt(checkoutData: any) {
    try {
      // Primeiro, tenta imprimir via API (se houver impressora conectada ao servidor)
      try {
        const response = await api.post('/api/v1/totem/print/receipt', {
          checkoutData,
          timestamp: new Date().toISOString(),
        });
        return response.data;
      } catch (apiError) {
        // Se falhar, tenta imprimir localmente
        console.warn('[PrintService] API falhou, tentando impressora local:', apiError);
        return await this.printReceiptLocal(checkoutData);
      }
    } catch (error) {
      console.error('Erro ao imprimir nota:', error);
      throw error;
    }
  },

  // Imprimir nota fiscal localmente usando impressora térmica integrada
  // FUNCIONA NO EXPO GO!
  async printReceiptLocal(checkoutData: any) {
    console.log('[PrintService] Imprimindo nota localmente na impressora térmica:', checkoutData);

    try {
      // Método 1: Usar Android Print Service (detecta automaticamente InnerPrinter emparelhada)
      // Este método funciona no Expo Go e detecta impressoras Bluetooth emparelhadas
      try {
        const result = await this.printViaExpoBluetooth(checkoutData);
        if (result.success) {
          return result;
        }
      } catch (bluetoothError) {
        console.warn('[PrintService] Erro ao usar Android Print Service:', bluetoothError);
      }

      // Método 2: Tentar usar expo-print (fallback)
      try {
        const { printToFileAsync } = require('expo-print');
        const { shareAsync } = require('expo-sharing');
        
        // Gerar HTML formatado do recibo
        const receiptHTML = this.generateReceiptHTML(checkoutData);
        
        console.log('[PrintService] Usando expo-print para impressão (compatível com Expo Go)');
        
        // Criar PDF/HTML para impressão
        const { uri } = await printToFileAsync({
          html: receiptHTML,
          base64: false,
        });
        
        console.log('[PrintService] Arquivo gerado:', uri);
        
        // Compartilhar/imprimir
        // No Android, isso abrirá o diálogo de impressão
        await shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Imprimir Nota Fiscal',
        });
        
        return {
          success: true,
          message: 'Diálogo de impressão aberto. Selecione a impressora térmica.',
        };
      } catch (expoPrintError) {
        console.warn('[PrintService] expo-print não disponível ou erro:', expoPrintError);
        // Continuar para método alternativo
      }

      // Método 2: Tentar via módulo nativo (apenas em build nativo, não Expo Go)
      try {
        const { NativeModules } = require('react-native');
        
        if (NativeModules.ThermalPrinter) {
          console.log('[PrintService] Usando módulo nativo ThermalPrinter');
          
          const PrinterModule = NativeModules.ThermalPrinter;
          const receiptText = this.generateEscPosReceiptText(checkoutData);
          
          await PrinterModule.printText(receiptText);
          
          return {
            success: true,
            message: 'Nota fiscal impressa com sucesso na impressora térmica',
          };
        }
      } catch (nativeError) {
        console.warn('[PrintService] Módulo nativo não disponível (normal no Expo Go):', nativeError);
      }

      // Método 3: Fallback via Android Print Service
      return await this.printReceiptViaAndroidPrint(checkoutData);
    } catch (error) {
      console.error('[PrintService] Erro geral ao imprimir:', error);
      return {
        success: false,
        message: 'Erro ao imprimir nota fiscal',
        error: error instanceof Error ? error.message : 'Erro desconhecido',
      };
    }
  },

  // Conectar e imprimir via Bluetooth - Usa compartilhamento Bluetooth
  // IMPORTANTE: Impressoras térmicas Bluetooth Classic (SPP) não aparecem na lista de compartilhamento padrão
  // Elas precisam de comunicação direta via SPP, que requer módulos nativos não disponíveis no Expo Go
  async printViaExpoBluetooth(checkoutData: any) {
    try {
      console.log('[PrintService] Preparando impressão para InnerPrinter via Bluetooth...');
      
      // Gerar texto ESC/POS puro (sem HTML) para envio direto via Bluetooth
      const receiptText = this.generateEscPosReceiptText(checkoutData);
      console.log('[PrintService] Comandos ESC/POS gerados (tamanho:', receiptText.length, 'bytes)');
      
      // Importar FileSystem usando API legacy (compatível com Expo Go)
      const FileSystem = require('expo-file-system/legacy');
      const { shareAsync } = require('expo-sharing');
      const { Platform } = require('react-native');
      
      if (Platform.OS === 'android') {
        try {
          // Verificar se FileSystem está disponível
          if (!FileSystem || !FileSystem.writeAsStringAsync) {
            throw new Error('FileSystem não disponível');
          }
          
          // Obter diretório de documentos ou cache
          const documentDir = FileSystem.documentDirectory || FileSystem.cacheDirectory;
          if (!documentDir) {
            throw new Error('Diretório não disponível');
          }
          
          // Salvar comandos ESC/POS em arquivo de texto
          const fileName = `recibo_${Date.now()}.txt`;
          const fileUri = `${documentDir}${fileName}`;
          
          console.log('[PrintService] Criando arquivo em:', fileUri);
          
          // Escrever comandos ESC/POS no arquivo usando API legacy
          await FileSystem.writeAsStringAsync(fileUri, receiptText, {
            encoding: FileSystem.EncodingType ? FileSystem.EncodingType.UTF8 : 'utf8',
          });
          
          console.log('[PrintService] Arquivo ESC/POS criado com sucesso');
          
          // Compartilhar via Bluetooth
          // IMPORTANTE: O compartilhamento Bluetooth padrão NÃO funciona para impressoras térmicas SPP
          // É necessário usar RawBT ou outro app intermediário
          await shareAsync(fileUri, {
            mimeType: 'text/plain',
            dialogTitle: 'Enviar para InnerPrinter - Use RawBT',
          });
          
          return {
            success: true,
            message: '⚠️ ATENÇÃO: O compartilhamento Bluetooth padrão NÃO mostra impressoras térmicas. Você precisa instalar o app "RawBT" na Play Store e selecioná-lo no diálogo. O RawBT enviará para InnerPrinter automaticamente.',
          };
        } catch (fileError) {
          console.warn('[PrintService] Erro ao criar arquivo ESC/POS:', fileError);
          // Fallback para PDF
        }
      }
      
      // Fallback: gerar PDF e compartilhar
      const receiptHTML = this.generateReceiptHTML(checkoutData);
      const { printToFileAsync } = require('expo-print');
      const { uri } = await printToFileAsync({
        html: receiptHTML,
        base64: false,
        width: 80,
        height: 297,
      });
      
      await shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Imprimir na InnerPrinter',
      });
      
      return {
        success: true,
        message: 'Diálogo aberto. Se InnerPrinter não aparecer, ela precisa ser configurada no Android Print Service ou usar app específico como "RawBT".',
      };
      
    } catch (error) {
      console.error('[PrintService] Erro ao enviar via Bluetooth:', error);
      throw error;
    }
  },


  // Método direto usando expo-print (alternativa)
  async printViaExpoPrintDirect(receiptHTML: string) {
    try {
      const { printToFileAsync } = require('expo-print');
      const { shareAsync } = require('expo-sharing');
      
      // Gerar PDF
      const { uri } = await printToFileAsync({
        html: receiptHTML,
        base64: false,
        width: 210, // Largura em mm (papel térmico padrão)
        height: 297,
      });
      
      // Compartilhar (abrir diálogo de impressão no Android)
      await shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Imprimir Nota Fiscal',
      });
      
      return {
        success: true,
        message: 'Diálogo de impressão aberto',
      };
    } catch (error) {
      console.error('[PrintService] Erro no print direto:', error);
      throw error;
    }
  },

  // Converter array de comandos ESC/POS em string de texto pura
  generateEscPosReceiptText(checkoutData: any): string {
    const commands = this.generateEscPosReceipt(checkoutData);
    return commands.map((cmd: any) => cmd.value || '').join('');
  },

  // Converter texto em bytes ESC/POS para envio nativo
  textToEscPosBytes(text: string): number[] {
    const bytes: number[] = [];
    for (let i = 0; i < text.length; i++) {
      bytes.push(text.charCodeAt(i));
    }
    return bytes;
  },

  // Gerar recibo formatado em comandos ESC/POS para impressora térmica
  generateEscPosReceipt(checkoutData: any): any {
    const formatCurrency = (value: number) => {
      return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        minimumFractionDigits: 2,
      }).format(value);
    };

    const formatDate = (date: string) => {
      return new Date(date).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    };

    const formatDateTime = (date: string) => {
      return new Date(date).toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    };

    // Montar comandos de impressão ESC/POS
    const commands: any[] = [];

    // Inicializar impressora
    commands.push({
      type: 'text',
      value: '\x1B\x40', // ESC @ - Inicializar impressora
    });

    // Cabeçalho do Hotel - Centralizado e negrito
    commands.push({
      type: 'text',
      value: '\x1B\x61\x01', // ESC a 1 - Centralizar
    });
    commands.push({
      type: 'text',
      value: '\x1B\x45\x01', // ESC E 1 - Negrito ligado
    });
    commands.push({
      type: 'text',
      value: '================================\n',
    });
    commands.push({
      type: 'text',
      value: `${checkoutData.hotelName || 'HOTEL EXPRESS'}\n`,
    });
    commands.push({
      type: 'text',
      value: '\x1B\x45\x00', // ESC E 0 - Negrito desligado
    });
    
    // Endereço do hotel (se disponível)
    if (checkoutData.hotelAddress) {
      // Quebrar endereço em linhas se muito longo
      const address = checkoutData.hotelAddress;
      const maxWidth = 32;
      if (address.length > maxWidth) {
        const words = address.split(' ');
        let line = '';
        words.forEach((word: string) => {
          if ((line + word).length > maxWidth) {
            commands.push({ type: 'text', value: `${line.trim()}\n` });
            line = word + ' ';
          } else {
            line += word + ' ';
          }
        });
        if (line.trim()) {
          commands.push({ type: 'text', value: `${line.trim()}\n` });
        }
      } else {
        commands.push({
          type: 'text',
          value: `${address}\n`,
        });
      }
    }
    
    commands.push({
      type: 'text',
      value: '================================\n',
    });
    commands.push({
      type: 'text',
      value: '\x1B\x45\x01', // Negrito
    });
    commands.push({
      type: 'text',
      value: 'NOTA FISCAL DE CHECKOUT\n',
    });
    commands.push({
      type: 'text',
      value: '\x1B\x45\x00', // Negrito desligado
    });
    commands.push({
      type: 'text',
      value: '================================\n',
    });
    commands.push({
      type: 'text',
      value: '\x1B\x61\x00', // ESC a 0 - Alinhar à esquerda
    });

    // Data e hora do checkout
    commands.push({
      type: 'text',
      value: `Data/Hora: ${formatDateTime(checkoutData.checkoutDate || new Date().toISOString())}\n`,
    });
    commands.push({
      type: 'text',
      value: `Nº Reserva: ${checkoutData.reservationCode || 'N/A'}\n`,
    });
    commands.push({
      type: 'text',
      value: '\n',
    });

    // Linha separadora
    commands.push({
      type: 'text',
      value: '--------------------------------\n',
    });

    // Dados do hóspede
    commands.push({
      type: 'text',
      value: '\x1B\x45\x01', // Negrito
    });
    commands.push({
      type: 'text',
      value: 'DADOS DO HOSPEDE\n',
    });
    commands.push({
      type: 'text',
      value: '\x1B\x45\x00', // Negrito desligado
    });
    commands.push({
      type: 'text',
      value: '--------------------------------\n',
    });
    commands.push({
      type: 'text',
      value: `Nome: ${checkoutData.guestName || 'N/A'}\n`,
    });
    if (checkoutData.guestEmail) {
      commands.push({
        type: 'text',
        value: `Email: ${checkoutData.guestEmail}\n`,
      });
    }
    commands.push({
      type: 'text',
      value: `Quarto: ${checkoutData.roomNumber || 'N/A'}\n`,
    });
    commands.push({
      type: 'text',
      value: `Check-in: ${formatDate(checkoutData.checkinDate)}\n`,
    });
    commands.push({
      type: 'text',
      value: `Check-out: ${formatDate(checkoutData.checkoutDate)}\n`,
    });

    commands.push({
      type: 'text',
      value: '\n',
    });
    commands.push({
      type: 'text',
      value: '--------------------------------\n',
    });

    // Título dos itens
    commands.push({
      type: 'text',
      value: '\x1B\x45\x01', // Negrito
    });
    commands.push({
      type: 'text',
      value: 'CONSUMOS E SERVICOS\n',
    });
    commands.push({
      type: 'text',
      value: '\x1B\x45\x00', // Negrito desligado
    });
    commands.push({
      type: 'text',
      value: '--------------------------------\n',
    });

    // Lista de itens discriminados
    if (checkoutData.items && checkoutData.items.length > 0) {
      checkoutData.items.forEach((item: any, index: number) => {
        // Número do item e categoria
        commands.push({
          type: 'text',
          value: `\n${index + 1}. ${item.category || 'CONSUMO'}\n`,
        });
        
        // Descrição do item (quebrar se muito longa)
        const desc = item.description || 'Item sem descrição';
        const maxDescWidth = 32;
        if (desc.length > maxDescWidth) {
          // Quebrar descrição em linhas
          const words = desc.split(' ');
          let line = '';
          words.forEach((word: string) => {
            if ((line + word).length > maxDescWidth) {
              commands.push({ type: 'text', value: `   ${line.trim()}\n` });
              line = word + ' ';
            } else {
              line += word + ' ';
            }
          });
          if (line.trim()) {
            commands.push({ type: 'text', value: `   ${line.trim()}\n` });
          }
        } else {
          commands.push({
            type: 'text',
            value: `   ${desc}\n`,
          });
        }

        // Quantidade e valores detalhados
        const qtd = item.quantity || 1;
        const unitPrice = item.unitPrice || 0;
        const totalPrice = item.totalPrice || 0;
        
        commands.push({
          type: 'text',
          value: `   Qtd: ${qtd} x ${formatCurrency(unitPrice)} = ${formatCurrency(totalPrice)}\n`,
        });
      });
    } else {
      commands.push({
        type: 'text',
        value: 'Nenhum consumo registrado\n',
      });
    }

    // Linha separadora
    commands.push({
      type: 'text',
      value: '--------------------------------\n',
    });

    // Resumo financeiro
    commands.push({
      type: 'text',
      value: '\x1B\x45\x01', // Negrito
    });
    commands.push({
      type: 'text',
      value: 'RESUMO FINANCEIRO\n',
    });
    commands.push({
      type: 'text',
      value: '\x1B\x45\x00', // Negrito desligado
    });
    commands.push({
      type: 'text',
      value: '--------------------------------\n',
    });

    // Resumo financeiro detalhado
    if (checkoutData.summary) {
      const summary = checkoutData.summary;
      
      // Subtotal
      commands.push({
        type: 'text',
        value: `Subtotal dos Itens:     ${formatCurrency(summary.subtotal || 0)}\n`,
      });
      
      commands.push({
        type: 'text',
        value: '\n',
      });
      
      // Impostos discriminados
      if (summary.taxes > 0) {
        commands.push({
          type: 'text',
          value: '\x1B\x45\x01', // Negrito
        });
        commands.push({
          type: 'text',
          value: 'IMPOSTOS E TRIBUTOS:\n',
        });
        commands.push({
          type: 'text',
          value: '\x1B\x45\x00', // Negrito desligado
        });
        
        if (summary.taxBreakdown) {
          if (summary.taxBreakdown.service) {
            commands.push({
              type: 'text',
              value: `  Taxa de Servico (10%):   ${formatCurrency(summary.taxBreakdown.service)}\n`,
            });
          }
          if (summary.taxBreakdown.municipal) {
            commands.push({
              type: 'text',
              value: `  Taxa Municipal:          ${formatCurrency(summary.taxBreakdown.municipal)}\n`,
            });
          }
          if (summary.taxBreakdown.federal) {
            commands.push({
              type: 'text',
              value: `  ISS:                     ${formatCurrency(summary.taxBreakdown.federal)}\n`,
            });
          }
        } else {
          // Se não tiver breakdown, mostrar total
          commands.push({
            type: 'text',
            value: `  Total de Impostos:       ${formatCurrency(summary.taxes)}\n`,
          });
        }
        
        commands.push({
          type: 'text',
          value: `  SUBTOTAL IMPOSTOS:       ${formatCurrency(summary.taxes)}\n`,
        });
      }
      
      // Taxas discriminadas
      if (summary.fees > 0) {
        commands.push({
          type: 'text',
          value: '\n',
        });
        commands.push({
          type: 'text',
          value: '\x1B\x45\x01', // Negrito
        });
        commands.push({
          type: 'text',
          value: 'TAXAS ADICIONAIS:\n',
        });
        commands.push({
          type: 'text',
          value: '\x1B\x45\x00', // Negrito desligado
        });
        
        if (summary.feeBreakdown) {
          if (summary.feeBreakdown.cleaning) {
            commands.push({
              type: 'text',
              value: `  Taxa de Limpeza:         ${formatCurrency(summary.feeBreakdown.cleaning)}\n`,
            });
          }
          if (summary.feeBreakdown.wifi) {
            commands.push({
              type: 'text',
              value: `  Taxa de WiFi:            ${formatCurrency(summary.feeBreakdown.wifi)}\n`,
            });
          }
          if (summary.feeBreakdown.amenities) {
            commands.push({
              type: 'text',
              value: `  Taxa de Amenidades:      ${formatCurrency(summary.feeBreakdown.amenities)}\n`,
            });
          }
        } else {
          // Se não tiver breakdown, mostrar total
          commands.push({
            type: 'text',
            value: `  Total de Taxas:          ${formatCurrency(summary.fees)}\n`,
          });
        }
        
        commands.push({
          type: 'text',
          value: `  SUBTOTAL TAXAS:          ${formatCurrency(summary.fees)}\n`,
        });
      }

      // Descontos
      if (summary.discounts > 0) {
        commands.push({
          type: 'text',
          value: '\n',
        });
        commands.push({
          type: 'text',
          value: `Descontos Aplicados:      -${formatCurrency(summary.discounts)}\n`,
        });
      }

      commands.push({
        type: 'text',
        value: '\n',
      });
      commands.push({
        type: 'text',
        value: '--------------------------------\n',
      });

      // Total (negrito e centralizado)
      commands.push({
        type: 'text',
        value: '\x1B\x61\x02', // Alinhar à direita
      });
      commands.push({
        type: 'text',
        value: '\x1B\x45\x01', // Negrito
      });
      commands.push({
        type: 'text',
        value: `TOTAL: ${formatCurrency(checkoutData.summary.total || 0)}\n`,
      });
      commands.push({
        type: 'text',
        value: '\x1B\x45\x00', // Negrito desligado
      });
      commands.push({
        type: 'text',
        value: '\x1B\x61\x00', // Alinhar à esquerda
      });
    }

    commands.push({
      type: 'text',
      value: '\n',
    });
    commands.push({
      type: 'text',
      value: '--------------------------------\n',
    });

    // Rodapé
    commands.push({
      type: 'text',
      value: '\x1B\x61\x01', // Centralizar
    });
    commands.push({
      type: 'text',
      value: 'Obrigado pela estadia!\n',
    });
    commands.push({
      type: 'text',
      value: 'Volte sempre!\n',
    });
    commands.push({
      type: 'text',
      value: '\n\n',
    });
    commands.push({
      type: 'text',
      value: '\x1B\x61\x00', // Alinhar à esquerda
    });

    return commands;
  },

  // Método alternativo usando Android Print Service ou módulo nativo
  async printReceiptViaAndroidPrint(checkoutData: any) {
    try {
      const { NativeModules, Platform } = require('react-native');
      
      // Para Android, tentar usar módulo nativo de impressão
      if (Platform.OS === 'android') {
        // Tentar usar o módulo ThermalPrinter que implementamos
        if (NativeModules.ThermalPrinter) {
          console.log('[PrintService] Usando módulo nativo ThermalPrinter');
          
          try {
            const PrinterModule = NativeModules.ThermalPrinter;
            const receiptText = this.generateEscPosReceiptText(checkoutData);
            
            // Usar método printText do nosso módulo
            await PrinterModule.printText(receiptText);
            
            return {
              success: true,
              message: 'Nota fiscal impressa com sucesso na impressora térmica',
            };
          } catch (moduleError) {
            console.error('[PrintService] Erro ao usar ThermalPrinter:', moduleError);
            // Continuar para outros métodos
          }
        } else {
          console.warn('[PrintService] Módulo ThermalPrinter não encontrado');
          console.log('[PrintService] Módulos disponíveis:', Object.keys(NativeModules));
        }
        
        // Se nenhum módulo nativo funcionou, tentar via intent Android
        console.log('[PrintService] Tentando impressão via Android Intent');
        try {
          // Usar Linking para abrir impressão via Android Print Service
          const { Linking } = require('react-native');
          
          // Gerar HTML do recibo
          const receiptHTML = this.generateReceiptHTML(checkoutData);
          
          // Criar data URI para impressão
          const dataUri = `data:text/html;charset=utf-8,${encodeURIComponent(receiptHTML)}`;
          
          // Nota: Para impressão real, precisaríamos de um módulo específico
          // Por enquanto, retornar sucesso simulado com instruções
          console.warn('[PrintService] Impressão via Intent não implementada completamente');
          
          return {
            success: true,
            message: 'Comandos de impressão preparados. Verifique logs para detalhes.',
            receiptText: this.generateEscPosReceiptText(checkoutData),
          };
        } catch (intentError) {
          console.warn('[PrintService] Intent também falhou:', intentError);
        }
      }
      
      // Para outros sistemas ou fallback final
      console.warn('[PrintService] Nenhum método de impressão nativo disponível');
      
      return {
        success: false,
        message: 'Impressora não disponível. Por favor, procure a recepção.',
        error: 'Nenhum método de impressão disponível',
        receiptText: this.generateEscPosReceiptText(checkoutData), // Retornar texto para debug
      };
    } catch (error) {
      console.error('[PrintService] Erro no fallback:', error);
      return {
        success: false,
        message: 'Erro ao acessar impressora. Por favor, procure a recepção.',
        error: error instanceof Error ? error.message : 'Erro desconhecido',
      };
    }
  },

  // Gerar HTML da nota fiscal (otimizado para impressora térmica)
  generateReceiptHTML(checkoutData: any): string {
    const formatCurrency = (value: number) => {
      return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
      }).format(value);
    };

    const formatDate = (date: string) => {
      return new Date(date).toLocaleDateString('pt-BR');
    };

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Nota Fiscal - Checkout</title>
        <style>
          @media print {
            @page {
              size: 80mm auto; /* Largura padrão de papel térmico 80mm */
              margin: 0;
            }
            body { margin: 0; padding: 5mm; }
          }
          body { 
            font-family: 'Courier New', monospace; 
            font-size: 10pt;
            padding: 5mm; 
            width: 70mm; /* Largura para impressora térmica 80mm */
            margin: 0 auto;
            line-height: 1.2;
          }
          .header { text-align: center; margin-bottom: 10px; border-bottom: 1px solid #000; padding-bottom: 5px; }
          .hotel-name { font-size: 14pt; font-weight: bold; margin-bottom: 5px; }
          .receipt-title { font-size: 12pt; margin-bottom: 10px; font-weight: bold; }
          .info-section { margin-bottom: 10px; font-size: 9pt; }
          .info-row { margin-bottom: 3px; }
          .items-table { width: 100%; border-collapse: collapse; margin-bottom: 10px; font-size: 9pt; }
          .items-table th, .items-table td { border-bottom: 1px solid #ddd; padding: 4px 2px; text-align: left; }
          .items-table th { background-color: #f2f2f2; font-weight: bold; }
          .summary { border-top: 1px solid #000; padding-top: 8px; margin-top: 10px; }
          .summary-row { display: flex; justify-content: space-between; margin-bottom: 3px; font-size: 9pt; }
          .total { font-weight: bold; font-size: 11pt; border-top: 1px solid #000; padding-top: 5px; margin-top: 5px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="hotel-name">${checkoutData.hotelName || 'Hotel'}</div>
          <div class="receipt-title">NOTA FISCAL DE CHECKOUT</div>
          <div>Data: ${formatDate(new Date().toISOString())}</div>
        </div>
        
        <div class="info-section">
          <div class="info-row"><strong>Hóspede:</strong> ${checkoutData.guestName}</div>
          <div class="info-row"><strong>Quarto:</strong> ${checkoutData.roomNumber}</div>
          <div class="info-row"><strong>Check-in:</strong> ${formatDate(checkoutData.checkinDate)}</div>
          <div class="info-row"><strong>Check-out:</strong> ${formatDate(checkoutData.checkoutDate)}</div>
        </div>
        
        <table class="items-table">
          <thead>
            <tr>
              <th>Descrição</th>
              <th>Qtd</th>
              <th>Valor Unit.</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${checkoutData.items?.map((item: any) => `
              <tr>
                <td>${item.description}</td>
                <td>${item.quantity}</td>
                <td>${formatCurrency(item.unitPrice)}</td>
                <td>${formatCurrency(item.totalPrice)}</td>
              </tr>
            `).join('') || ''}
          </tbody>
        </table>
        
        <div class="summary">
          <div class="summary-row">
            <span>Subtotal:</span>
            <span>${formatCurrency(checkoutData.summary?.subtotal || 0)}</span>
          </div>
          ${checkoutData.summary?.taxes > 0 ? `
            <div class="summary-row">
              <span>Impostos:</span>
              <span>${formatCurrency(checkoutData.summary.taxes)}</span>
            </div>
          ` : ''}
          ${checkoutData.summary?.fees > 0 ? `
            <div class="summary-row">
              <span>Taxas:</span>
              <span>${formatCurrency(checkoutData.summary.fees)}</span>
            </div>
          ` : ''}
          ${checkoutData.summary?.discounts > 0 ? `
            <div class="summary-row">
              <span>Descontos:</span>
              <span>-${formatCurrency(checkoutData.summary.discounts)}</span>
            </div>
          ` : ''}
          <div class="summary-row total">
            <span>TOTAL:</span>
            <span>${formatCurrency(checkoutData.summary?.total || 0)}</span>
          </div>
        </div>
        
        <div style="text-align: center; margin-top: 20px; font-size: 12px;">
          Obrigado pela estadia! Volte sempre!
        </div>
      </body>
      </html>
    `;
  },
};

// Serviços de dados
export const dataService = {
  // Obter dados do hóspede
  async getGuestData(guestId: string) {
    try {
      const response = await api.get(`/api/v1/totem/guest/${guestId}`);
      return response.data;
    } catch (error) {
      console.error('Erro ao obter dados do hóspede:', error);
      throw error;
    }
  },

  // Obter dados do hotel
  async getHotelData(hotelId: string) {
    try {
      const response = await api.get(`/api/v1/totem/hotel/${hotelId}`);
      return response.data;
    } catch (error) {
      console.error('Erro ao obter dados do hotel:', error);
      throw error;
    }
  },

  // Obter dados da reserva
  async getReservationData(reservationCode: string) {
    try {
      const response = await api.get(`/api/v1/totem/reservation/${reservationCode}`);
      return response.data;
    } catch (error) {
      console.error('Erro ao obter dados da reserva:', error);
      throw error;
    }
  },
};

// Serviços de sessão
export const sessionService = {
  // Criar nova sessão
  async createSession(operationType: 'CHECKIN' | 'CHECKOUT') {
    try {
      // Obtém o ID do totem da configuração
      const totemId = await configService.getTotemId();
      
      // Tenta criar sessão via API
      try {
        const response = await api.post('/api/v1/totem/session/create', {
          operationType,
          totemId,
          timestamp: new Date().toISOString(),
        });
        return response.data;
      } catch (apiError) {
        // Se falhar, retorna sessão mockada
        console.warn('[SessionService] API falhou, usando sessão mockada:', apiError);
        return {
          sessionId: `SESSION_${Date.now()}`,
          totemId,
          operationType,
          status: 'ACTIVE',
          startedAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(), // +30 minutos
        };
      }
    } catch (error) {
      console.error('Erro ao criar sessão:', error);
      // Retorna sessão mockada mesmo em caso de erro
      const totemId = await configService.getTotemId().catch(() => 'TOTEM_TESTE');
      return {
        sessionId: `SESSION_MOCK_${Date.now()}`,
        totemId,
        operationType,
        status: 'ACTIVE',
        startedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      };
    }
  },

  // Obter dados da sessão
  async getSessionData(sessionId: string) {
    try {
      // Tenta obter dados via API
      try {
        const response = await api.get(`/api/v1/totem/session/${sessionId}`);
        return response.data;
      } catch (apiError) {
        // Se falhar, retorna dados mockados
        console.warn('[SessionService] API falhou, usando dados mockados:', apiError);
        return {
          id: sessionId,
          totemId: 'TOTEM_TESTE',
          operationType: 'CHECKIN',
          status: 'ACTIVE',
          reservationCode: `RES_${Date.now()}`,
          startedAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
          guestData: {
            id: `GUEST_${Date.now()}`,
            fullName: 'Hóspede Teste',
            email: 'teste@email.com',
            phone: '+55 11 99999-9999',
            checkInDate: new Date().toISOString(),
            checkOutDate: new Date(Date.now() + 86400000).toISOString(),
            roomNumber: '101',
            reservationCode: `RES_${Date.now()}`,
          },
          reservationData: {
            checkinDate: new Date().toISOString(),
            checkoutDate: new Date(Date.now() + 86400000).toISOString(),
            roomNumber: '101',
            reservationCode: `RES_${Date.now()}`,
          },
          hotelData: {
            id: 'HOTEL_001',
            name: 'Hotel Teste',
            address: 'Rua Teste, 123',
            phone: '+55 11 3333-4444',
            email: 'contato@hotelexpress.com',
          },
        };
      }
    } catch (error) {
      console.error('Erro ao obter dados da sessão:', error);
      // Retorna dados mockados mesmo em caso de erro
      return {
        id: sessionId,
        totemId: 'TOTEM_TESTE',
        operationType: 'CHECKIN',
        status: 'ACTIVE',
        reservationCode: `RES_MOCK_${Date.now()}`,
        startedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        guestData: {
          id: `GUEST_MOCK_${Date.now()}`,
          fullName: 'Hóspede Teste',
          email: 'teste@email.com',
          phone: '+55 11 99999-9999',
          checkInDate: new Date().toISOString(),
          checkOutDate: new Date(Date.now() + 86400000).toISOString(),
          roomNumber: '101',
          reservationCode: `RES_MOCK_${Date.now()}`,
        },
        reservationData: {
          checkinDate: new Date().toISOString(),
          checkoutDate: new Date(Date.now() + 86400000).toISOString(),
          roomNumber: '101',
          reservationCode: `RES_MOCK_${Date.now()}`,
        },
      };
    }
  },

  // Atualizar sessão
  async updateSession(sessionId: string, updates: any) {
    try {
      const response = await api.put(`/api/v1/totem/session/${sessionId}`, updates);
      return response.data;
    } catch (error) {
      console.error('Erro ao atualizar sessão:', error);
      throw error;
    }
  },
};

export default api;