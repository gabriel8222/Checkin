import api from './api';

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  documentoTipo: string;
  documentoNumero: string;
  nacionalidade: string;
  nascimento: string;
}

export interface FNRH {
  id: string;
  dataEntradaPrevista: string;
  dataSaidaPrevista: string;
  motivoViagem: string;
  meioTransporte: string;
  placaVeiculo: string;
  cidadeOrigem: string;
  estadoOrigem: string;
  paisOrigem: string;
  cidadeDestino: string;
  estadoDestino: string;
  paisDestino: string;
  acompanhantesInfo: any;
}

export interface Hospedagem {
  id: string;
  quartoNumero: string;
  dataCheckinEfetivo: string | null;
  dataCheckoutEfetivo: string | null;
  statusHospedagem: string;
  criadoEm: string;
  usuario: Usuario;
  fnrh: FNRH | null;
  // Datas previstas da reserva
  dataEntradaPrevista: string | null;
  dataSaidaPrevista: string | null;
  // Datas efetivas de checkin/checkout
  dataCheckinEfetivo: string | null;
  dataCheckoutEfetivo: string | null;
}

export interface SearchResult {
  hospedagem: Hospedagem;
  podeFazerCheckin: boolean;
  podeFazerCheckout: boolean;
}

export interface CheckinRequest {
  quartoNumero?: string;
  observacoes?: string;
}

export interface CheckoutRequest {
  observacoes?: string;
}

export interface HistoryResponse {
  hospedagens: Hospedagem[];
  paginacao: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface HistoryFilters {
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}

class ManualCheckinApiService {
  // Buscar hospedagem por CPF ou número da reserva
  async searchHospedagem(searchData: { cpf?: string; reservaId?: string }): Promise<SearchResult> {
    try {
      console.log('🔍 Buscando hospedagem:', searchData);
      const response = await api.post('/hotel-portal/manual-checkin/search', searchData);
      console.log('✅ Hospedagem encontrada:', response.status);
      return response.data;
    } catch (error: any) {
      console.error('❌ Erro ao buscar hospedagem:', {
        message: error?.message,
        code: error?.code,
        status: error?.response?.status,
        data: error?.response?.data,
      });
      
      // Se for erro de rede, tentar novamente
      if (error?.code === 'NETWORK_ERROR' || error?.message?.includes('Network Error')) {
        console.log('🔄 Tentando novamente em 2 segundos...');
        await new Promise(resolve => setTimeout(resolve, 2000));
        try {
          const retryResponse = await api.post('/hotel-portal/manual-checkin/search', searchData);
          console.log('✅ Retry bem-sucedido:', retryResponse.status);
          return retryResponse.data;
        } catch (retryError: any) {
          console.error('❌ Retry falhou:', retryError?.message);
        }
      }
      
      throw error;
    }
  }

  // Realizar check-in
  async realizarCheckin(hospedagemId: string, data: CheckinRequest): Promise<void> {
    try {
      console.log('🔍 Realizando checkin:', { hospedagemId, data });
      const response = await api.post(`/hotel-portal/manual-checkin/${hospedagemId}`, data);
      console.log('✅ Checkin realizado:', response.status);
      return response.data;
    } catch (error: any) {
      console.error('❌ Erro ao realizar checkin:', error?.message);
      throw error;
    }
  }

  // Realizar check-out
  async realizarCheckout(hospedagemId: string, data: CheckoutRequest): Promise<void> {
    try {
      console.log('🔍 Realizando checkout:', { hospedagemId, data });
      console.log('🌐 URL da requisição:', `/hotel-portal/manual-checkin/${hospedagemId}/checkout`);
      console.log('📋 Dados enviados:', JSON.stringify(data, null, 2));
      
      const response = await api.post(`/hotel-portal/manual-checkin/${hospedagemId}/checkout`, data);
      console.log('✅ Checkout realizado:', response.status);
      console.log('📄 Resposta:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Erro ao realizar checkout:', error?.message);
      console.error('🔍 Detalhes do erro:', {
        status: error?.response?.status,
        statusText: error?.response?.statusText,
        url: error?.config?.url,
        method: error?.config?.method,
        data: error?.response?.data,
        headers: error?.config?.headers,
      });
      throw error;
    }
  }

  // Buscar histórico
  async getHistory(filters: HistoryFilters = {}): Promise<HistoryResponse> {
    try {
      const params = new URLSearchParams();
      
      if (filters.dateFrom) params.append('dateFrom', filters.dateFrom);
      if (filters.dateTo) params.append('dateTo', filters.dateTo);
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());

      const response = await api.get(`/hotel-portal/manual-checkin/history?${params}`);
      return response.data;
    } catch (error: any) {
      console.error('❌ Erro ao buscar histórico:', error?.message);
      throw error;
    }
  }
}

export const manualCheckinApi = new ManualCheckinApiService();
