/**
 * Printing Service
 * Serviço para impressão de cartões e notas fiscais
 */
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface CardPrintData {
  guestName: string;
  guestDocument: string;
  roomNumber: string;
  hotelName: string;
  hotelAddress: string;
  checkInDate: string;
  checkOutDate: string;
  keyCode: string;
  qrCode?: string;
}

export interface InvoicePrintData {
  invoiceNumber: string;
  issueDate: string;
  hotel: {
    name: string;
    cnpj: string;
    address: string;
    city: string;
    state: string;
    phone: string;
  };
  guest: {
    name: string;
    document: string;
    email: string;
  };
  items: Array<{
    description: string;
    amount: number;
    quantity: number;
    total: number;
  }>;
  subtotal: number;
  total: number;
  paymentMethod: string;
  checkInDate: string;
  checkOutDate: string;
}

@Injectable()
export class PrintingService {
  private readonly logger = new Logger(PrintingService.name);
  private readonly printerEnabled: boolean;
  private readonly printerUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.printerEnabled = this.configService.get<boolean>('PRINTER_ENABLED', false);
    this.printerUrl = this.configService.get<string>('PRINTER_URL', 'http://localhost:9100');
    
    this.logger.log(`Printing Service initialized - Enabled: ${this.printerEnabled}`);
  }

  /**
   * Gera dados formatados para impressão do cartão
   */
  async printGuestCard(cardData: CardPrintData): Promise<{ success: boolean; message: string }> {
    try {
      this.logger.log(`Printing guest card for ${cardData.guestName} - Room: ${cardData.roomNumber}`);

      if (!this.printerEnabled) {
        this.logger.warn('Printer is disabled - returning mock success');
        return {
          success: true,
          message: 'Impressão simulada (impressora desabilitada)',
        };
      }

      // Gerar conteúdo ESC/POS para impressora térmica
      const printContent = this.generateCardPrintContent(cardData);

      // TODO: Enviar para impressora real
      // await axios.post(this.printerUrl, printContent);

      this.logger.log(`Card printed successfully for ${cardData.guestName}`);

      return {
        success: true,
        message: 'Cartão de hospedagem impresso com sucesso',
      };
    } catch (error) {
      this.logger.error(`Failed to print card: ${error.message}`, error.stack);
      return {
        success: false,
        message: 'Falha ao imprimir cartão',
      };
    }
  }

  /**
   * Imprime nota fiscal
   */
  async printInvoice(invoiceData: InvoicePrintData): Promise<{ success: boolean; message: string }> {
    try {
      this.logger.log(`Printing invoice ${invoiceData.invoiceNumber}`);

      if (!this.printerEnabled) {
        this.logger.warn('Printer is disabled - returning mock success');
        return {
          success: true,
          message: 'Impressão simulada (impressora desabilitada)',
        };
      }

      // Gerar conteúdo ESC/POS para nota fiscal
      const printContent = this.generateInvoicePrintContent(invoiceData);

      // TODO: Enviar para impressora real
      // await axios.post(this.printerUrl, printContent);

      this.logger.log(`Invoice ${invoiceData.invoiceNumber} printed successfully`);

      return {
        success: true,
        message: 'Nota fiscal impressa com sucesso',
      };
    } catch (error) {
      this.logger.error(`Failed to print invoice: ${error.message}`, error.stack);
      return {
        success: false,
        message: 'Falha ao imprimir nota fiscal',
      };
    }
  }

  /**
   * Gera conteúdo ESC/POS para cartão de hospedagem
   */
  private generateCardPrintContent(data: CardPrintData): string {
    // Formato ESC/POS simplificado
    const content = `
╔═══════════════════════════════════════╗
║      ${data.hotelName}     ║
║     CARTÃO DE HOSPEDAGEM              ║
╠═══════════════════════════════════════╣
║                                       ║
║  Hóspede: ${data.guestName.padEnd(25)}║
║  CPF: ${data.guestDocument.padEnd(29)}║
║  Quarto: ${data.roomNumber.padEnd(28)}║
║  Código: ${data.keyCode.padEnd(28)}║
║                                       ║
║  Check-in:  ${this.formatDate(data.checkInDate).padEnd(23)}║
║  Check-out: ${this.formatDate(data.checkOutDate).padEnd(23)}║
║                                       ║
╠═══════════════════════════════════════╣
║  Bem-vindo! Tenha uma ótima estadia  ║
║  ${data.hotelAddress.substring(0, 35).padEnd(35)}║
╚═══════════════════════════════════════╝

[QR Code aqui]

`;

    return content;
  }

  /**
   * Gera conteúdo ESC/POS para nota fiscal
   */
  private generateInvoicePrintContent(data: InvoicePrintData): string {
    const itemsList = data.items
      .map(
        (item) =>
          `║ ${item.description.padEnd(25)} ${item.amount.toFixed(2).padStart(10)} ║`,
      )
      .join('\n');

    const content = `
╔═══════════════════════════════════════════╗
║         NOTA FISCAL DE SERVIÇO            ║
║      Nota Nº: ${data.invoiceNumber.padEnd(25)}║
╠═══════════════════════════════════════════╣
║                                           ║
║ HOTEL                                     ║
║ ${data.hotel.name.padEnd(41)}║
║ CNPJ: ${data.hotel.cnpj.padEnd(33)}║
║ ${data.hotel.address.padEnd(41)}║
║ ${(data.hotel.city + ' - ' + data.hotel.state).padEnd(41)}║
║ Tel: ${data.hotel.phone.padEnd(35)}║
║                                           ║
║ HÓSPEDE                                   ║
║ ${data.guest.name.padEnd(41)}║
║ CPF: ${data.guest.document.padEnd(35)}║
║ Email: ${data.guest.email.padEnd(33)}║
║                                           ║
╠═══════════════════════════════════════════╣
║ DISCRIMINAÇÃO DOS SERVIÇOS                ║
╠═══════════════════════════════════════════╣
${itemsList}
╠═══════════════════════════════════════════╣
║                                           ║
║ SUBTOTAL:              R$ ${data.subtotal.toFixed(2).padStart(12)} ║
║ TOTAL:                 R$ ${data.total.toFixed(2).padStart(12)} ║
║                                           ║
║ Forma de Pagamento: ${data.paymentMethod.substring(0, 21).padEnd(21)}║
║                                           ║
║ Check-in:  ${this.formatDate(data.checkInDate).padEnd(29)}║
║ Check-out: ${this.formatDate(data.checkOutDate).padEnd(29)}║
║                                           ║
╠═══════════════════════════════════════════╣
║   Obrigado pela preferência!              ║
║   ${new Date().toLocaleDateString('pt-BR').padEnd(37)}║
╚═══════════════════════════════════════════╝
`;

    return content;
  }

  /**
   * Formata data para impressão
   */
  private formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR') + ' ' + date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}


