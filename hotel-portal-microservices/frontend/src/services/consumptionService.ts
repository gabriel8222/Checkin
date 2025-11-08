import api from './api';

export interface Consumption {
  id: string;
  hospedagemId: string;
  itemDescricao: string;
  valor: number;
  dataHoraConsumo: string;
  statusPagamento: string;
  registradoPor: string;
  criadoEm: string;
  hospedagem?: {
    id: string;
    quartoNumero: string;
    usuario: {
      id: string;
      nome: string;
      email: string;
    };
  };
}

export interface ConsumptionFilters {
  search?: string;
  status?: string;
  dateRange?: { start: string; end: string };
  category?: string;
  page?: number;
  limit?: number;
}

export interface ConsumptionResponse {
  consumos: Consumption[];
  paginacao: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CreateConsumptionData {
  hospedagemId: string;
  itemDescricao: string;
  valor: number;
  dataHoraConsumo?: string;
  statusPagamento?: string;
  registradoPor?: string;
}

export interface UpdateConsumptionData {
  itemDescricao?: string;
  valor?: number;
  dataHoraConsumo?: string;
  registradoPor?: string;
}

class ConsumptionService {
  async getConsumptions(filters: any = {}): Promise<any> {
    try {
      // Verificar se o usuário está autenticado
      const token = localStorage.getItem('hotel-portal-token');
      if (!token) {
        console.log('⚠️ Usuário não autenticado - retornando dados mock');
        return this.getMockConsumptionData();
      }

      const params = new URLSearchParams();
      
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());
      if (filters.guestId) params.append('guestId', filters.guestId);
      if (filters.categoryId) params.append('categoryId', filters.categoryId);
      if (filters.status) params.append('status', filters.status);
      if (filters.dateFrom) params.append('dateFrom', filters.dateFrom);
      if (filters.dateTo) params.append('dateTo', filters.dateTo);

      console.log('🔍 Fazendo requisição para:', `/consumptions?${params.toString()}`);
      const response = await api.get(`/consumptions?${params.toString()}`);
      console.log('✅ Resposta recebida:', response.status);
      return response.data;
    } catch (error: any) {
      console.error('❌ Erro ao obter consumos:', {
        message: error?.message || 'Erro desconhecido',
        code: error?.code || 'UNKNOWN',
        status: error?.response?.status || 'N/A',
        data: error?.response?.data || 'N/A'
      });
      
      // Se for erro 401 (não autenticado), redirecionar para login
      if (error?.response?.status === 401) {
        console.log('🔒 Usuário não autenticado - redirecionando para login');
        window.location.href = '/login';
        return this.getMockConsumptionData();
      }
      
      // Retornar dados mock em caso de erro
      return this.getMockConsumptionData();
    }
  }

  async getConsumptionDetails(consumptionId: string): Promise<any> {
    try {
      const response = await api.get(`/consumptions/${consumptionId}`);
      return response.data;
    } catch (error) {
      console.error('Erro ao obter detalhes do consumo:', error);
      throw error;
    }
  }

  async createConsumption(consumptionData: any): Promise<any> {
    try {
      const response = await api.post('/consumptions', consumptionData);
      return response.data;
    } catch (error) {
      console.error('Erro ao criar consumo:', error);
      throw error;
    }
  }

  async updateConsumption(consumptionId: string, consumptionData: any): Promise<any> {
    try {
      const response = await api.patch(`/consumptions/${consumptionId}`, consumptionData);
      return response.data;
    } catch (error) {
      console.error('Erro ao atualizar consumo:', error);
      throw error;
    }
  }

  async deleteConsumption(consumptionId: string): Promise<void> {
    try {
      await api.delete(`/consumptions/${consumptionId}`);
    } catch (error) {
      console.error('Erro ao deletar consumo:', error);
      throw error;
    }
  }

  // Métodos para categorias
  async getConsumptionCategories(): Promise<any> {
    try {
      const response = await api.get('/categories');
      return response.data;
    } catch (error) {
      console.error('Erro ao obter categorias:', error);
      throw error;
    }
  }

  async createConsumptionCategory(categoryData: any): Promise<any> {
    try {
      const response = await api.post('/categories', categoryData);
      return response.data;
    } catch (error) {
      console.error('Erro ao criar categoria:', error);
      throw error;
    }
  }

  async updateConsumptionCategory(categoryId: string, categoryData: any): Promise<any> {
    try {
      const response = await api.patch(`/categories/${categoryId}`, categoryData);
      return response.data;
    } catch (error) {
      console.error('Erro ao atualizar categoria:', error);
      throw error;
    }
  }

  async deleteConsumptionCategory(categoryId: string): Promise<void> {
    try {
      await api.delete(`/categories/${categoryId}`);
    } catch (error) {
      console.error('Erro ao deletar categoria:', error);
      throw error;
    }
  }

  // Dados mock para fallback
  private getMockConsumptionData(): any {
    return {
      data: [
        {
          id: '1',
          guestId: 'guest-1',
          itemName: 'Minibar - Coca-Cola',
          quantity: 2,
          unitPrice: 4.25,
          totalPrice: 8.50,
          description: 'Refrigerante do minibar',
          status: 'confirmed',
          createdAt: '2025-01-15T14:30:00Z',
          guest: {
            id: 'guest-1',
            name: 'João Silva',
            email: 'joao.silva@email.com',
          },
        },
        {
          id: '2',
          guestId: 'guest-2',
          itemName: 'Lavanderia - Camisa',
          quantity: 1,
          unitPrice: 25.00,
          totalPrice: 25.00,
          description: 'Lavagem de camisa',
          status: 'pending',
          createdAt: '2025-01-15T09:15:00Z',
          guest: {
            id: 'guest-2',
            name: 'Maria Santos',
            email: 'maria.santos@email.com',
          },
        },
        {
          id: '3',
          guestId: 'guest-3',
          itemName: 'Room Service - Hambúrguer',
          quantity: 1,
          unitPrice: 35.00,
          totalPrice: 35.00,
          description: 'Hambúrguer artesanal',
          status: 'confirmed',
          createdAt: '2025-01-15T20:45:00Z',
          guest: {
            id: 'guest-3',
            name: 'Pedro Costa',
            email: 'pedro.costa@email.com',
          },
        },
      ],
      meta: {
        total: 3,
        page: 1,
        limit: 10,
        totalPages: 1,
      },
    };
  }
}

export const consumptionService = new ConsumptionService();
export default consumptionService;
