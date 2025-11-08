import api from './api';

export interface FinancialTransaction {
  id: string;
  hotelId: string;
  hospedagemId?: string;
  paymentTransactionId?: string;
  tipo: 'receita' | 'despesa';
  categoria: 'hospedagem' | 'consumos' | 'servicos' | 'manutencao' | 'marketing';
  descricao: string;
  valor: number;
  moeda: string;
  formaPagamento?: string;
  status: 'pendente' | 'confirmado' | 'pago' | 'cancelado';
  dataTransacao: string;
  dataPagamento?: string;
  nfeNumero?: string;
  nfeStatus?: string;
  nfeChave?: string;
  nfeUrl?: string;
  reconciliationStatus: 'pendente' | 'reconciliado';
  reconciliationDate?: string;
  reconciliationNotes?: string;
  criadoEm: string;
  atualizadoEm: string;
  criadoPor?: string;
  atualizadoPor?: string;
}

export interface CreateFinancialTransactionDto {
  hospedagemId?: string;
  paymentTransactionId?: string;
  tipo: 'receita' | 'despesa';
  categoria: 'hospedagem' | 'consumos' | 'servicos' | 'manutencao' | 'marketing';
  descricao: string;
  valor: number;
  moeda?: string;
  formaPagamento?: string;
  status?: string;
  dataTransacao: string;
  dataPagamento?: string;
}

export interface UpdateFinancialTransactionDto {
  tipo?: 'receita' | 'despesa';
  categoria?: 'hospedagem' | 'consumos' | 'servicos' | 'manutencao' | 'marketing';
  descricao?: string;
  valor?: number;
  moeda?: string;
  formaPagamento?: string;
  status?: 'pendente' | 'confirmado' | 'pago' | 'cancelado';
  dataTransacao?: string;
  dataPagamento?: string;
}

export interface FinancialTransactionFilter {
  search?: string;
  tipo?: 'receita' | 'despesa';
  categoria?: 'hospedagem' | 'consumos' | 'servicos' | 'manutencao' | 'marketing';
  status?: 'pendente' | 'confirmado' | 'pago' | 'cancelado';
  reconciliationStatus?: 'pendente' | 'reconciliado';
  dataInicio?: string;
  dataFim?: string;
  page?: number;
  limit?: number;
}

export interface FinancialTransactionsResponse {
  data: FinancialTransaction[];
  total: number;
  page: number;
  limit: number;
}

export interface BankReconciliation {
  id: string;
  hotelId: string;
  financialTransactionId?: string;
  bankStatementId?: string;
  tipo: 'extrato' | 'transacao';
  descricao: string;
  valor: number;
  dataTransacao: string;
  dataProcessamento: string;
  status: 'pendente' | 'reconciliado' | 'divergente';
  observacoes?: string;
  criadoEm: string;
  atualizadoEm: string;
}

export interface CreateBankReconciliationDto {
  financialTransactionId?: string;
  bankStatementId?: string;
  tipo: 'extrato' | 'transacao';
  descricao: string;
  valor: number;
  dataTransacao: string;
  observacoes?: string;
}

export interface BankStatement {
  id: string;
  hotelId: string;
  nomeArquivo: string;
  tipoArquivo: 'ofx' | 'csv' | 'txt';
  dataInicio: string;
  dataFim: string;
  totalTransacoes: number;
  valorTotal: number;
  status: 'pendente' | 'processado' | 'erro';
  observacoes?: string;
  criadoEm: string;
  atualizadoEm: string;
  criadoPor?: string;
}

export interface UploadBankStatementDto {
  nomeArquivo: string;
  tipoArquivo: 'ofx' | 'csv' | 'txt';
  dataInicio: string;
  dataFim: string;
  observacoes?: string;
}

export interface NFeTemplate {
  id: string;
  hotelId: string;
  nome: string;
  tipo: 'hospedagem' | 'consumos' | 'servicos';
  template: any;
  isActive: boolean;
  criadoEm: string;
  atualizadoEm: string;
  criadoPor?: string;
}

export interface CreateNFeTemplateDto {
  nome: string;
  tipo: 'hospedagem' | 'consumos' | 'servicos';
  template: string;
  isActive?: boolean;
}

export interface GenerateNFEDto {
  financialTransactionId: string;
  tipo?: 'hospedagem' | 'consumos' | 'servicos';
  observacoes?: string;
}

export interface NFeResponse {
  id: string;
  numero: string;
  chave: string;
  status: string;
  url?: string;
  xml?: string;
  pdf?: string;
  observacoes?: string;
  criadoEm: string;
  atualizadoEm: string;
}

export interface FinancialSummary {
  totalReceitas: number;
  totalDespesas: number;
  receitasPendentes: number;
  despesasPendentes: number;
  receitasReconciliadas: number;
  despesasReconciliadas: number;
  lucro: number;
}

export interface DashboardKPIs {
  summary: FinancialSummary;
  pendingReconciliations: number;
  recentTransactions: FinancialTransaction[];
}

class FinancialApiService {
  // ===== TRANSACTIONS =====
  async createTransaction(data: CreateFinancialTransactionDto): Promise<FinancialTransaction> {
    const response = await api.post('/financial/transactions', data);
    return response.data;
  }

  async getTransactions(hotelId: string, filters?: FinancialTransactionFilter): Promise<FinancialTransactionsResponse> {
    const params = new URLSearchParams();
    params.append('hotelId', hotelId);
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }
    
    const response = await api.get(`/financial/transactions?${params.toString()}`);
    return response.data;
  }

  async getTransactionById(id: string): Promise<FinancialTransaction> {
    const response = await api.get(`/financial/transactions/${id}`);
    return response.data;
  }

  async updateTransaction(id: string, data: UpdateFinancialTransactionDto): Promise<FinancialTransaction> {
    const response = await api.put(`/financial/transactions/${id}`, data);
    return response.data;
  }

  async deleteTransaction(id: string): Promise<void> {
    await api.delete(`/financial/transactions/${id}`);
  }

  async reconcileTransaction(id: string, notes?: string): Promise<FinancialTransaction> {
    const response = await api.post(`/financial/transactions/${id}/reconcile`, { notes });
    return response.data;
  }

  // ===== BANK RECONCILIATION =====
  async createBankReconciliation(data: CreateBankReconciliationDto): Promise<BankReconciliation> {
    const response = await api.post('/financial/reconciliations', data);
    return response.data;
  }

  async getBankReconciliations(filters?: any): Promise<any> {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }
    
    const response = await api.get(`/financial/reconciliations?${params.toString()}`);
    return response.data;
  }

  async uploadBankStatement(data: UploadBankStatementDto): Promise<BankStatement> {
    const response = await api.post('/financial/statements/upload', data);
    return response.data;
  }

  // ===== NFE =====
  async createNFeTemplate(data: CreateNFeTemplateDto): Promise<NFeTemplate> {
    const response = await api.post('/financial/nfe/templates', data);
    return response.data;
  }

  async getNFeTemplates(): Promise<NFeTemplate[]> {
    const response = await api.get('/financial/nfe/templates');
    return response.data;
  }

  async generateNFe(data: GenerateNFEDto): Promise<NFeResponse> {
    const response = await api.post('/financial/nfe/generate', data);
    return response.data;
  }

  async updateNFeStatus(transactionId: string, status: string, observacoes?: string): Promise<FinancialTransaction> {
    const response = await api.put(`/financial/transactions/${transactionId}/nfe-status`, {
      status,
      observacoes,
    });
    return response.data;
  }

  // ===== REPORTS =====
  async getFinancialSummary(hotelId: string, startDate?: string, endDate?: string): Promise<FinancialSummary> {
    const params = new URLSearchParams();
    params.append('hotelId', hotelId);
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const response = await api.get(`/financial/reports/summary?${params.toString()}`);
    return response.data;
  }

  // ===== DASHBOARD =====
  async getDashboardKPIs(hotelId: string): Promise<DashboardKPIs> {
    try {
      // Verificar se o usuário está autenticado
      const token = localStorage.getItem('hotel-portal-token');
      if (!token) {
        console.log('⚠️ Usuário não autenticado - retornando dados mock para KPIs');
        return this.getMockDashboardKPIs();
      }

      const response = await api.get(`/financial/dashboard/kpis?hotelId=${hotelId}`);
      return response.data;
    } catch (error: any) {
      console.error('❌ Erro ao obter KPIs do dashboard:', error);
      
      // Se for erro 401 (não autenticado), redirecionar para login
      if (error?.response?.status === 401) {
        console.log('🔒 Usuário não autenticado - redirecionando para login');
        window.location.href = '/login';
        return this.getMockDashboardKPIs();
      }
      
      // Retornar dados mock em caso de erro
      return this.getMockDashboardKPIs();
    }
  }

  // Métodos mock para fallback
  private getMockDashboardKPIs(): DashboardKPIs {
    return {
      summary: {
        totalReceitas: 125000,
        totalDespesas: 75000,
        receitasPendentes: 15000,
        despesasPendentes: 5000,
        receitasReconciliadas: 110000,
        despesasReconciliadas: 70000,
        lucro: 50000,
      },
      pendingReconciliations: 8,
      recentTransactions: [
        {
          id: '1',
          tipo: 'receita',
          descricao: 'Hospedagem - Quarto 101',
          valor: 250,
          dataTransacao: '2025-01-15T14:30:00Z',
          status: 'confirmado',
        },
        {
          id: '2',
          tipo: 'despesa',
          descricao: 'Manutenção - Ar condicionado',
          valor: 150,
          dataTransacao: '2025-01-15T10:15:00Z',
          status: 'pago',
        },
      ],
      bookingStats: {
        totalReservas: 45,
        totalReceitas: 125000,
        receitasPendentes: 15000,
        checkIns: 12,
        checkOuts: 8,
        receitasPorServico: {
          hospedagem: 100000,
          alimentacao: 15000,
          servicos: 10000,
        },
        receitasPorMetodo: {
          cartaoCredito: 75000,
          pix: 35000,
          dinheiro: 15000,
        },
      },
    } as any;
  }
}

export const financialApi = new FinancialApiService();
