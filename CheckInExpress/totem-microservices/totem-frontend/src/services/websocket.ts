// WebSocket service para comunicação em tempo real

import { io, Socket } from 'socket.io-client';
import Constants from 'expo-constants';

const WEBSOCKET_URL =
  process.env.EXPO_PUBLIC_WEBSOCKET_URL ||
  Constants.expoConfig?.extra?.websocketUrl ||
  'http://localhost:3004'; // Notification Service (fallback)

class WebSocketService {
  private socket: Socket | null = null;
  private totemId: string = 'TOTEM_01';

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.socket = io(WEBSOCKET_URL, {
          transports: ['websocket'],
          timeout: 10000,
        });

        this.socket.on('connect', () => {
          console.log('WebSocket connected');
          this.registerTotem();
          resolve();
        });

        this.socket.on('disconnect', () => {
          console.log('WebSocket disconnected');
        });

        this.socket.on('error', (error) => {
          console.error('WebSocket error:', error);
          reject(error);
        });

        // Timeout para conexão
        setTimeout(() => {
          if (!this.socket?.connected) {
            reject(new Error('WebSocket connection timeout'));
          }
        }, 10000);

      } catch (error) {
        reject(error);
      }
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  private registerTotem(): void {
    if (this.socket) {
      this.socket.emit('totem:register', {
        totemId: this.totemId,
        timestamp: new Date().toISOString(),
      });
    }
  }

  // Eventos de sessão
  startSession(sessionId: string, operationType: string): void {
    if (this.socket) {
      this.socket.emit('session:start', {
        sessionId,
        operationType,
        totemId: this.totemId,
        timestamp: new Date().toISOString(),
      });
    }
  }

  completeSession(sessionId: string, success: boolean): void {
    if (this.socket) {
      this.socket.emit('session:complete', {
        sessionId,
        success,
        totemId: this.totemId,
        timestamp: new Date().toISOString(),
      });
    }
  }

  // Eventos de validação
  qrValidated(sessionId: string, success: boolean): void {
    if (this.socket) {
      this.socket.emit('qr:validated', {
        sessionId,
        success,
        totemId: this.totemId,
        timestamp: new Date().toISOString(),
      });
    }
  }

  facialValidated(sessionId: string, success: boolean): void {
    if (this.socket) {
      this.socket.emit('facial:validated', {
        sessionId,
        success,
        totemId: this.totemId,
        timestamp: new Date().toISOString(),
      });
    }
  }

  // Listeners para eventos do servidor
  onSessionCreated(callback: (data: any) => void): void {
    if (this.socket) {
      this.socket.on('session:created', callback);
    }
  }

  onQRValidated(callback: (data: any) => void): void {
    if (this.socket) {
      this.socket.on('qr:validated', callback);
    }
  }

  onFacialValidated(callback: (data: any) => void): void {
    if (this.socket) {
      this.socket.on('facial:validated', callback);
    }
  }

  onSessionCompleted(callback: (data: any) => void): void {
    if (this.socket) {
      this.socket.on('session:completed', callback);
    }
  }

  onNotification(callback: (data: any) => void): void {
    if (this.socket) {
      this.socket.on('notification', callback);
    }
  }

  // Remover listeners
  removeAllListeners(): void {
    if (this.socket) {
      this.socket.removeAllListeners();
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

export const webSocketService = new WebSocketService();
export default webSocketService;
