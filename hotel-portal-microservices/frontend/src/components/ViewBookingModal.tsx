import React from 'react';
import { Booking } from '../services/bookingsService';

interface ViewBookingModalProps {
  booking: Booking | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ViewBookingModal: React.FC<ViewBookingModalProps> = ({
  booking,
  isOpen,
  onClose,
}) => {
  if (!isOpen || !booking) return null;

  const formatCurrency = (value: number | null | undefined): string => {
    if (value === null || value === undefined) return 'R$ 0,00';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatDate = (dateString: string): string => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const formatDateTime = (dateString: string): string => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('pt-BR');
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'checkin':
        return 'Check-in';
      case 'reservada':
        return 'Reservada';
      case 'checkout':
        return 'Check-out';
      case 'cancelada':
        return 'Cancelada';
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'checkin':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'reservada':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'checkout':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'cancelada':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-neutral-200">
          <h2 className="text-xl font-bold text-neutral-900">
            Detalhes da Reserva
          </h2>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 flex-1 overflow-y-auto">
          {/* Status */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-neutral-600">Status</span>
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(booking.statusHospedagem)}`}>
              {getStatusText(booking.statusHospedagem)}
            </span>
          </div>

          {/* Informações do Hóspede */}
          <div className="bg-neutral-50 rounded-xl p-4">
            <h3 className="text-lg font-semibold text-neutral-900 mb-3">Informações do Hóspede</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-neutral-600">Nome</label>
                <p className="text-neutral-900">{booking.usuario.nome}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-600">Email</label>
                <p className="text-neutral-900">{booking.usuario.email}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-600">Telefone</label>
                <p className="text-neutral-900">{booking.usuario.telefone}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-600">ID do Usuário</label>
                <p className="text-neutral-900 text-sm">{booking.usuario.id}</p>
              </div>
            </div>
          </div>

          {/* Informações da Reserva */}
          <div className="bg-neutral-50 rounded-xl p-4">
            <h3 className="text-lg font-semibold text-neutral-900 mb-3">Informações da Reserva</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-neutral-600">Número do Quarto</label>
                <p className="text-neutral-900 font-semibold">{booking.quartoNumero}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-600">Valor Total</label>
                <p className="text-neutral-900 font-semibold">{formatCurrency(booking.valorTotal)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-600">Data de Check-in</label>
                <p className="text-neutral-900">{formatDate(booking.dataCheckin)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-600">Data de Check-out</label>
                <p className="text-neutral-900">{formatDate(booking.dataCheckout)}</p>
              </div>
              {booking.dataCheckinEfetivo && (
                <div>
                  <label className="text-sm font-medium text-neutral-600">Check-in Efetivo</label>
                  <p className="text-neutral-900">{formatDateTime(booking.dataCheckinEfetivo)}</p>
                </div>
              )}
              {booking.dataCheckoutEfetivo && (
                <div>
                  <label className="text-sm font-medium text-neutral-600">Check-out Efetivo</label>
                  <p className="text-neutral-900">{formatDateTime(booking.dataCheckoutEfetivo)}</p>
                </div>
              )}
            </div>
          </div>

          {/* Informações do Sistema */}
          <div className="bg-neutral-50 rounded-xl p-4">
            <h3 className="text-lg font-semibold text-neutral-900 mb-3">Informações do Sistema</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-neutral-600">ID da Reserva</label>
                <p className="text-neutral-900 text-sm">{booking.id}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-600">Criado em</label>
                <p className="text-neutral-900 text-sm">{formatDateTime(booking.criadoEm)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-600">Atualizado em</label>
                <p className="text-neutral-900 text-sm">{formatDateTime(booking.atualizadoEm)}</p>
              </div>
            </div>
          </div>

          {/* Pagamentos */}
          {booking.pagamentos && booking.pagamentos.length > 0 && (
            <div className="bg-neutral-50 rounded-xl p-4">
              <h3 className="text-lg font-semibold text-neutral-900 mb-3">Pagamentos</h3>
              <div className="space-y-2">
                {booking.pagamentos.map((pagamento, index) => (
                  <div key={index} className="flex justify-between items-center p-3 bg-white rounded-lg">
                    <div>
                      <p className="font-medium text-neutral-900">
                        {pagamento.metodoPagamento || 'Pagamento'}
                      </p>
                      <p className="text-sm text-neutral-600">
                        {formatDateTime(pagamento.criadoEm)}
                      </p>
                    </div>
                    <span className="font-semibold text-neutral-900">
                      {formatCurrency(pagamento.valor)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Consumos */}
          {booking.consumos && booking.consumos.length > 0 && (
            <div className="bg-neutral-50 rounded-xl p-4">
              <h3 className="text-lg font-semibold text-neutral-900 mb-3">Consumos</h3>
              <div className="space-y-2">
                {booking.consumos.map((consumo, index) => (
                  <div key={index} className="flex justify-between items-center p-3 bg-white rounded-lg">
                    <div>
                      <p className="font-medium text-neutral-900">
                        {consumo.descricao || 'Consumo'}
                      </p>
                      <p className="text-sm text-neutral-600">
                        {formatDateTime(consumo.criadoEm)}
                      </p>
                    </div>
                    <span className="font-semibold text-neutral-900">
                      {formatCurrency(consumo.valor)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end p-6 border-t border-neutral-200 space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-neutral-600 hover:text-neutral-800 font-medium transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
