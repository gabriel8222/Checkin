import { io, Socket } from 'socket.io-client';
import { toast } from 'sonner';

export interface RealTimeEvent {
  id: string;
  type: 'checkin' | 'checkout' | 'reserva' | 'quarto_disponivel' | 'pagamento' | 'consumo' | 'sistema';
  title: string;
  message: string;
  timestamp: Date;
  data?: any;
  priority: 'low' | 'medium' | 'high';
}

export interface DashboardUpdate {
  timestamp: Date;
  data: {
    estatisticas: {
      totalHospedagens: number;
      hospedagensAtivas: number;
      checkinsHoje: number;
      checkoutsHoje: number;
      receitaMes: number;
      ocupacaoAtual: number;
    };
  };
}

class WebSocketService {
  private socket: Socket | null = null;
  private hotelId: string | null = null;
  private isConnected = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000; // 1 segundo

  // Callbacks para eventos
  private eventCallbacks: ((event: RealTimeEvent) => void)[] = [];
  private dashboardCallbacks: ((update: DashboardUpdate) => void)[] = [];
  private connectionCallbacks: ((connected: boolean) => void)[] = [];

  // Histórico de eventos (últimos 50 eventos)
  private eventHistory: RealTimeEvent[] = [];

  connect(hotelId: string, token: string) {
    if (this.socket && this.isConnected) {
      console.log('WebSocket já está conectado');
      return;
    }

    this.hotelId = hotelId;
    
    try {
      console.log('🔌 Conectando ao WebSocket...');
      console.log('🏨 Hotel ID:', hotelId);
      console.log('🔑 Token:', token ? 'Presente' : 'Ausente');
      
      // Conectar ao WebSocket (sem namespace específico, gateway usa namespace raiz)
      this.socket = io('http://localhost:3000', {
        transports: ['websocket', 'polling'],
        autoConnect: true,
        reconnection: true,
        reconnectionAttempts: this.maxReconnectAttempts,
        reconnectionDelay: this.reconnectDelay,
        auth: {
          hotelId: hotelId,
          token: token,
        },
      });

      this.setupEventListeners();
      
    } catch (error) {
      console.error('Erro ao conectar WebSocket:', error);
      this.handleConnectionError();
    }
  }

  private setupEventListeners() {
    if (!this.socket) return;

    // Evento de conexão
    this.socket.on('connect', () => {
      console.log('✅ WebSocket conectado');
      this.isConnected = true;
      this.reconnectAttempts = 0;
      this.notifyConnectionChange(true);
      
      // Autenticar após conexão
      if (this.hotelId) {
        const token = localStorage.getItem('hotel-portal-token');
        if (token) {
          this.authenticate(token);
        }
      }
    });

    // Evento de desconexão
    this.socket.on('disconnect', (reason) => {
      console.log('❌ WebSocket desconectado:', reason);
      this.isConnected = false;
      this.notifyConnectionChange(false);
      
      if (reason === 'io server disconnect') {
        // Servidor desconectou, tentar reconectar
        this.socket?.connect();
      }
    });

    // Evento de erro
    this.socket.on('connect_error', (error) => {
      console.error('❌ Erro de conexão WebSocket:', error);
      this.handleConnectionError();
    });

    // Evento de reconexão
    this.socket.on('reconnect', (attemptNumber) => {
      console.log(`🔄 WebSocket reconectado na tentativa ${attemptNumber}`);
      this.isConnected = true;
      this.reconnectAttempts = 0;
      this.notifyConnectionChange(true);
      
      // Reautenticar após reconexão
      if (this.hotelId) {
        const token = localStorage.getItem('hotel-portal-token');
        if (token) {
          this.authenticate(token);
        }
      }
    });

    // Evento de falha na reconexão
    this.socket.on('reconnect_failed', () => {
      console.error('❌ Falha na reconexão WebSocket');
      this.notifyConnectionChange(false);
    });

    // Eventos de negócio
    this.socket.on('real-time-event', (event: RealTimeEvent) => {
      console.log('📡 Evento recebido:', event);
      this.handleRealTimeEvent(event);
    });

    this.socket.on('dashboard-updated', (update: DashboardUpdate) => {
      console.log('📊 Dashboard atualizado:', update);
      this.handleDashboardUpdate(update);
    });

    this.socket.on('recent-events', (events: RealTimeEvent[]) => {
      console.log('📋 Eventos recentes recebidos:', events);
      
      // Garantir que todos os eventos tenham IDs únicos
      const eventsWithUniqueIds = events.map(event => ({
        ...event,
        id: event.id && !event.id.startsWith('recent-') 
          ? event.id 
          : `recent-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      }));
      
      this.eventHistory = [...eventsWithUniqueIds, ...this.eventHistory].slice(0, 50);
    });
  }

  private authenticate(token: string) {
    if (!this.socket || !this.hotelId) return;

    console.log('🔐 Autenticando WebSocket...');
    
    this.socket.emit('authenticate', {
      hotelId: this.hotelId,
      token: token,
    });

    // Entrar na sala do hotel
    this.socket.emit('join-hotel-room', {
      hotelId: this.hotelId,
      room: 'main',
    });
  }

  private handleRealTimeEvent(event: RealTimeEvent) {
    // Garantir que o evento tenha um ID único
    if (!event.id || event.id.startsWith('recent-')) {
      event.id = `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    // Adicionar ao histórico
    this.eventHistory.unshift(event);
    if (this.eventHistory.length > 50) {
      this.eventHistory = this.eventHistory.slice(0, 50);
    }

    // Notificar callbacks
    this.eventCallbacks.forEach(callback => callback(event));

    // Mostrar toast baseado na prioridade
    this.showEventToast(event);
  }

  private handleDashboardUpdate(update: DashboardUpdate) {
    // Notificar callbacks
    this.dashboardCallbacks.forEach(callback => callback(update));
  }

  private handleConnectionError() {
    this.reconnectAttempts++;
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('❌ Máximo de tentativas de reconexão atingido');
      toast.error('Falha na conexão com eventos em tempo real');
    }
  }

  private showEventToast(event: RealTimeEvent) {
    const getToastIcon = () => {
      switch (event.type) {
        case 'checkin': return '✅';
        case 'checkout': return '🚪';
        case 'reserva': return '📋';
        case 'quarto_disponivel': return '🏠';
        case 'pagamento': return '💳';
        case 'consumo': return '🍽️';
        case 'sistema': return '⚙️';
        default: return '📢';
      }
    };

    const getToastStyle = () => {
      switch (event.priority) {
        case 'high': return { style: { background: '#fef2f2', border: '1px solid #fecaca' } };
        case 'medium': return { style: { background: '#fffbeb', border: '1px solid #fed7aa' } };
        case 'low': return { style: { background: '#f0f9ff', border: '1px solid #bae6fd' } };
        default: return {};
      }
    };

    toast(event.title, {
      description: event.message,
      icon: getToastIcon(),
      ...getToastStyle(),
      duration: event.priority === 'high' ? 8000 : 5000,
    });
  }

  private notifyConnectionChange(connected: boolean) {
    this.connectionCallbacks.forEach(callback => callback(connected));
  }

  // Métodos públicos
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.isConnected = false;
    this.hotelId = null;
    this.notifyConnectionChange(false);
  }

  // Callbacks para eventos
  onEvent(callback: (event: RealTimeEvent) => void) {
    this.eventCallbacks.push(callback);
    return () => {
      const index = this.eventCallbacks.indexOf(callback);
      if (index > -1) {
        this.eventCallbacks.splice(index, 1);
      }
    };
  }

  onDashboardUpdate(callback: (update: DashboardUpdate) => void) {
    this.dashboardCallbacks.push(callback);
    return () => {
      const index = this.dashboardCallbacks.indexOf(callback);
      if (index > -1) {
        this.dashboardCallbacks.splice(index, 1);
      }
    };
  }

  onConnectionChange(callback: (connected: boolean) => void) {
    this.connectionCallbacks.push(callback);
    return () => {
      const index = this.connectionCallbacks.indexOf(callback);
      if (index > -1) {
        this.connectionCallbacks.splice(index, 1);
      }
    };
  }

  // Getters
  get isConnectedStatus() {
    return this.isConnected;
  }

  get getEventHistory() {
    return [...this.eventHistory];
  }

  // Método para enviar eventos customizados (se necessário)
  sendCustomEvent(eventType: string, data: any) {
    if (this.socket && this.isConnected) {
      this.socket.emit('custom-event', { type: eventType, data });
    }
  }
}

// Instância singleton
export const websocketService = new WebSocketService();
export default websocketService;
