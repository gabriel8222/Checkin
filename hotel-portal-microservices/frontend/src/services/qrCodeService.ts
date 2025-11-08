import jsQR from 'jsqr';
import QRCode from 'qrcode';

interface QRCodeData {
  bookingId: string;
  guestId: string;
  timestamp: number;
  type: 'checkin' | 'checkout';
}

interface QRCodeScannerConfig {
  onSuccess: (data: QRCodeData) => void;
  onError: (error: string) => void;
  onClose: () => void;
}

class QRCodeService {
  private scanner: any = null;

  /**
   * Inicia o scanner de QR Code
   */
  async startScanner(config: QRCodeScannerConfig): Promise<void> {
    try {
      // Verificar se o navegador suporta getUserMedia
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        config.onError('Este navegador não suporta acesso à câmera');
        return;
      }

      // Solicitar permissão para acessar a câmera
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'environment', // Câmera traseira para melhor leitura
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });

      // Criar elemento de vídeo para exibir a câmera
      const video = document.createElement('video');
      video.srcObject = stream;
      video.autoplay = true;
      video.muted = true;
      video.playsInline = true;
      video.style.width = '100%';
      video.style.height = '100%';
      video.style.objectFit = 'cover';

      // Canvas para capturar frames
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        config.onError('Não foi possível criar o contexto do canvas');
        return;
      }

      // Container para o scanner
      const scannerContainer = document.getElementById('qr-scanner-container');
      if (!scannerContainer) {
        config.onError('Container do scanner não encontrado');
        return;
      }

      // Limpar container e adicionar vídeo
      scannerContainer.innerHTML = '';
      scannerContainer.appendChild(video);

      // Adicionar overlay com área de foco
      const overlay = document.createElement('div');
      overlay.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 250px;
        height: 250px;
        border: 2px solid #3b82f6;
        border-radius: 12px;
        background: rgba(59, 130, 246, 0.1);
        pointer-events: none;
        z-index: 10;
      `;
      scannerContainer.appendChild(overlay);

      // Adicionar instruções
      const instructions = document.createElement('div');
      instructions.style.cssText = `
        position: absolute;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(0, 0, 0, 0.7);
        color: white;
        padding: 10px 20px;
        border-radius: 20px;
        font-size: 14px;
        text-align: center;
        z-index: 10;
      `;
      instructions.textContent = 'Posicione o QR Code dentro da área azul';
      scannerContainer.appendChild(instructions);

      // Função para processar frames
      const processFrame = async () => {
        if (video.readyState === video.HAVE_ENOUGH_DATA) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

          try {
            // Aqui você pode integrar uma biblioteca de QR Code como jsQR
            // Por enquanto, vamos simular a detecção
            await this.simulateQRDetection(canvas, config);
          } catch (error) {
            console.error('Erro ao processar QR Code:', error);
          }
        }

        // Continuar processamento
        requestAnimationFrame(processFrame);
      };

      // Iniciar processamento
      video.addEventListener('loadedmetadata', () => {
        processFrame();
      });

      this.scanner = {
        stream,
        video,
        canvas,
        container: scannerContainer
      };

    } catch (error: any) {
      console.error('Erro ao iniciar scanner:', error);
      config.onError(`Erro ao acessar câmera: ${error.message}`);
    }
  }

  /**
   * Para o scanner
   */
  stopScanner(): void {
    if (this.scanner) {
      if (this.scanner.stream) {
        this.scanner.stream.getTracks().forEach((track: MediaStreamTrack) => {
          track.stop();
        });
      }

      if (this.scanner.container) {
        this.scanner.container.innerHTML = '';
      }

      this.scanner = null;
    }
  }

  /**
   * Detecta QR Code usando jsQR
   */
  private async detectQRCode(canvas: HTMLCanvasElement, config: QRCodeScannerConfig): Promise<void> {
    const context = canvas.getContext('2d');
    if (!context) {
      config.onError('Não foi possível obter contexto do canvas');
      return;
    }

    try {
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height);
      
      if (code) {
        console.log('QR Code detectado:', code.data);
        
        try {
          const parsedData = JSON.parse(code.data);
          
          if (this.validateQRData(parsedData)) {
            config.onSuccess(parsedData);
          } else {
            config.onError('QR Code inválido: formato de dados incorreto');
          }
        } catch (parseError) {
          config.onError('QR Code inválido: não é um JSON válido');
        }
      }
    } catch (error) {
      console.error('Erro ao detectar QR Code:', error);
      config.onError('Erro ao processar imagem da câmera');
    }
  }

  /**
   * Gera QR Code (para uso no app mobile)
   */
  async generateQRCode(data: QRCodeData): Promise<string> {
    try {
      const qrDataString = JSON.stringify(data);
      const qrCodeDataURL = await QRCode.toDataURL(qrDataString, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
      return qrCodeDataURL;
    } catch (error) {
      console.error('Erro ao gerar QR Code:', error);
      throw new Error('Falha ao gerar QR Code');
    }
  }

  /**
   * Valida dados do QR Code
   */
  validateQRData(data: any): data is QRCodeData {
    return (
      data &&
      typeof data.bookingId === 'string' &&
      typeof data.guestId === 'string' &&
      typeof data.timestamp === 'number' &&
      (data.type === 'checkin' || data.type === 'checkout')
    );
  }

  /**
   * Verifica se o QR Code ainda é válido (não expirado)
   */
  isQRCodeValid(data: QRCodeData, maxAgeMinutes: number = 30): boolean {
    const now = Date.now();
    const age = (now - data.timestamp) / (1000 * 60); // idade em minutos
    return age <= maxAgeMinutes;
  }
}

export const qrCodeService = new QRCodeService();
export default qrCodeService;
