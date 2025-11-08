import api from './api';

export interface DashboardStats {
  totalHospedagens: number;
  hospedagensAtivas: number;
  checkinsHoje: number;
  checkoutsHoje: number;
  receitaMes: number;
  ocupacaoAtual: number;
}

export interface ChartData {
  mes?: number;
  nome: string;
  total: number;
  data?: string;
}

export interface DashboardData {
  estatisticas: DashboardStats;
  graficos: {
    hospedagensPorMes: ChartData[];
    checkinsPorDia: ChartData[];
  };
}

export interface RealtimeEvent {
  id: string;
  type: 'checkin' | 'checkout' | 'payment' | 'alert' | 'maintenance';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  timestamp: number;
}

class DashboardService {
  async getDashboardData(): Promise<DashboardData> {
    try {
      console.log('Tentando obter dados reais do dashboard...');
      const response = await api.get<DashboardData>('/hotel-portal/dashboard');
      console.log('Dados reais obtidos:', response.data);
      return response.data;
    } catch (error) {
      console.error('Erro ao obter dados do dashboard:', error);
      console.log('Retornando dados mock para o dashboard...');
      return this.getMockDashboardData();
    }
  }

  async getRealtimeEvents(): Promise<RealtimeEvent[]> {
    try {
      const response = await api.get<RealtimeEvent[]>('/hotel-portal/events');
      return response.data;
    } catch (error) {
      console.error('Erro ao obter eventos em tempo real:', error);
      return this.getMockEvents();
    }
  }

  private getMockDashboardData(): DashboardData {
    return {
      estatisticas: {
        totalHospedagens: 1247,
        hospedagensAtivas: 89,
        checkinsHoje: 12,
        checkoutsHoje: 8,
        receitaMes: 125430.50,
        ocupacaoAtual: 78.5,
      },
      graficos: {
        hospedagensPorMes: [
          { mes: 1, nome: 'Jan', total: 105 },
          { mes: 2, nome: 'Fev', total: 118 },
          { mes: 3, nome: 'Mar', total: 98 },
          { mes: 4, nome: 'Abr', total: 125 },
          { mes: 5, nome: 'Mai', total: 142 },
          { mes: 6, nome: 'Jun', total: 128 },
        ],
        checkinsPorDia: [
          { nome: 'Seg', total: 12 },
          { nome: 'Ter', total: 15 },
          { nome: 'Qua', total: 18 },
          { nome: 'Qui', total: 14 },
          { nome: 'Sex', total: 22 },
          { nome: 'Sáb', total: 25 },
          { nome: 'Dom', total: 8 },
        ],
      },
    };
  }

  private getMockEvents(): RealtimeEvent[] {
    return [
      {
        id: '1',
        type: 'checkin',
        title: 'Check-in realizado',
        message: 'Hóspede João Silva fez check-in no quarto 205',
        priority: 'medium',
        timestamp: Date.now() - 300000,
      },
      {
        id: '2',
        type: 'payment',
        title: 'Pagamento recebido',
        message: 'Pagamento de R$ 450,00 confirmado para reserva #1234',
        priority: 'high',
        timestamp: Date.now() - 600000,
      },
    ];
  }
}

export const dashboardService = new DashboardService();
export default dashboardService;
