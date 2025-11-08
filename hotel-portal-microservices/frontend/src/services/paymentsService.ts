import api from './api';

export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  currency: string;
  status: 'PENDING' | 'PROCESSING' | 'SUCCEEDED' | 'FAILED' | 'CANCELLED' | 'REFUNDED';
  paymentMethod: 'CREDIT_CARD' | 'DEBIT_CARD' | 'PIX' | 'BOLETO' | 'BANK_TRANSFER' | 'CASH';
  gateway: 'MERCADO_PAGO' | 'STRIPE' | 'PAGSEGURO' | 'PAYPAL';
  gatewayReference?: string;
  processedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentSummary {
  total: number;
  succeeded: number;
  pending: number;
  failed: number;
  refunded: number;
  byMethod: {
    method: string;
    amount: number;
    percentage: number;
  }[];
  byGateway: {
    gateway: string;
    amount: number;
    percentage: number;
  }[];
}

class PaymentsService {
  async getPayments(filters?: {
    status?: string;
    gateway?: string;
    paymentMethod?: string;
    limit?: number;
  }): Promise<Payment[]> {
    try {
      // Verificar se o usuário está autenticado
      const token = localStorage.getItem('hotel-portal-token');
      if (!token) {
        console.log('⚠️ Usuário não autenticado - retornando dados mock para pagamentos');
        return this.getMockPayments();
      }

      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.append(key, value.toString());
          }
        });
      }
      
      const response = await api.get(`/payments?${params.toString()}`);
      return response.data || [];
    } catch (error: any) {
      console.warn('Erro ao buscar pagamentos:', error);
      
      // Se for erro 401 (não autenticado), redirecionar para login
      if (error?.response?.status === 401) {
        console.log('🔒 Usuário não autenticado - redirecionando para login');
        window.location.href = '/login';
        return this.getMockPayments();
      }
      
      return this.getMockPayments();
    }
  }

  async getPaymentSummary(): Promise<PaymentSummary> {
    try {
      const payments = await this.getPayments({ limit: 1000 });
      
      const total = payments.reduce((sum, payment) => sum + payment.amount, 0);
      const succeeded = payments.filter(p => p.status === 'SUCCEEDED').reduce((sum, p) => sum + p.amount, 0);
      const pending = payments.filter(p => ['PENDING', 'PROCESSING'].includes(p.status)).reduce((sum, p) => sum + p.amount, 0);
      const failed = payments.filter(p => p.status === 'FAILED').reduce((sum, p) => sum + p.amount, 0);
      const refunded = payments.filter(p => p.status === 'REFUNDED').reduce((sum, p) => sum + p.amount, 0);

      // Agrupar por método de pagamento
      const methodGroups = payments.reduce((groups, payment) => {
        const method = payment.paymentMethod;
        if (!groups[method]) {
          groups[method] = { amount: 0, count: 0 };
        }
        groups[method].amount += payment.amount;
        groups[method].count += 1;
        return groups;
      }, {} as Record<string, { amount: number; count: number }>);

      const byMethod = Object.entries(methodGroups).map(([method, data]) => ({
        method: this.formatPaymentMethod(method),
        amount: data.amount,
        percentage: total > 0 ? Math.round((data.amount / total) * 100) : 0,
      }));

      // Agrupar por gateway
      const gatewayGroups = payments.reduce((groups, payment) => {
        const gateway = payment.gateway;
        if (!groups[gateway]) {
          groups[gateway] = { amount: 0, count: 0 };
        }
        groups[gateway].amount += payment.amount;
        groups[gateway].count += 1;
        return groups;
      }, {} as Record<string, { amount: number; count: number }>);

      const byGateway = Object.entries(gatewayGroups).map(([gateway, data]) => ({
        gateway: this.formatGateway(gateway),
        amount: data.amount,
        percentage: total > 0 ? Math.round((data.amount / total) * 100) : 0,
      }));

      return {
        total,
        succeeded,
        pending,
        failed,
        refunded,
        byMethod,
        byGateway,
      };
    } catch (error) {
      console.warn('Erro ao gerar resumo de pagamentos:', error);
      return {
        total: 0,
        succeeded: 0,
        pending: 0,
        failed: 0,
        refunded: 0,
        byMethod: [],
        byGateway: [],
      };
    }
  }

  private formatPaymentMethod(method: string): string {
    const methods: Record<string, string> = {
      'CREDIT_CARD': 'Cartão de Crédito',
      'DEBIT_CARD': 'Cartão de Débito',
      'PIX': 'PIX',
      'BOLETO': 'Boleto',
      'BANK_TRANSFER': 'Transferência',
      'CASH': 'Dinheiro',
    };
    return methods[method] || method;
  }

  private formatGateway(gateway: string): string {
    const gateways: Record<string, string> = {
      'MERCADO_PAGO': 'Mercado Pago',
      'STRIPE': 'Stripe',
      'PAGSEGURO': 'PagSeguro',
      'PAYPAL': 'PayPal',
    };
    return gateways[gateway] || gateway;
  }

  private getMockPayments(): Payment[] {
    return [
      {
        id: '1',
        bookingId: 'booking-1',
        amount: 250.00,
        currency: 'BRL',
        status: 'SUCCEEDED',
        paymentMethod: 'CREDIT_CARD',
        gateway: 'STRIPE',
        gatewayReference: 'pi_1234567890',
        processedAt: '2025-01-15T14:30:00Z',
        createdAt: '2025-01-15T14:25:00Z',
        updatedAt: '2025-01-15T14:30:00Z',
      },
      {
        id: '2',
        bookingId: 'booking-2',
        amount: 180.00,
        currency: 'BRL',
        status: 'PENDING',
        paymentMethod: 'PIX',
        gateway: 'MERCADO_PAGO',
        createdAt: '2025-01-15T10:15:00Z',
        updatedAt: '2025-01-15T10:15:00Z',
      },
      {
        id: '3',
        bookingId: 'booking-3',
        amount: 320.00,
        currency: 'BRL',
        status: 'SUCCEEDED',
        paymentMethod: 'DEBIT_CARD',
        gateway: 'PAGSEGURO',
        gatewayReference: 'tx_0987654321',
        processedAt: '2025-01-15T16:45:00Z',
        createdAt: '2025-01-15T16:40:00Z',
        updatedAt: '2025-01-15T16:45:00Z',
      },
    ];
  }
}

export const paymentsService = new PaymentsService();
