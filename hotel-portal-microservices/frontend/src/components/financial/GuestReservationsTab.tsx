"use client";
import { useState, useEffect } from 'react';
import { useAuth } from '@/store/auth';
import { guestReservationsService, GuestReservation } from '@/services/guestReservationsService';
import { toast } from 'sonner';
import InvoiceGenerationModal from './InvoiceGenerationModal';
import DisputeModal from './DisputeModal';

export default function GuestReservationsTab() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [reservations, setReservations] = useState<GuestReservation[]>([]);
  const [selectedReservation, setSelectedReservation] = useState<GuestReservation | null>(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const [filters, setFilters] = useState({
    search: '',
    status: '',
    paymentStatus: '',
    dateFrom: '',
    dateTo: '',
  });

  useEffect(() => {
    if (!user) return;
    loadReservations();
  }, [user, filters]);

  const loadReservations = async () => {
    try {
      setLoading(true);
      // Obter hotelId do usuário
      const hotelId = user?.hotel?.id || user?.hotelId || 'default-hotel-id';
      const data = await guestReservationsService.getReservations(hotelId, filters);
      setReservations(data);
    } catch (error) {
      console.error('Erro ao carregar reservas:', error);
      toast.error('Erro ao carregar reservas');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateInvoice = (reservation: GuestReservation) => {
    setSelectedReservation(reservation);
    setShowInvoiceModal(true);
  };

  const handleOpenDispute = (reservation: GuestReservation) => {
    setSelectedReservation(reservation);
    setShowDisputeModal(true);
  };

  const handleViewDetails = (reservation: GuestReservation) => {
    setSelectedReservation(reservation);
    setShowDetails(true);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { bg: string; text: string }> = {
      CONFIRMADA: { bg: 'bg-green-100', text: 'text-green-800' },
      PENDENTE: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
      CANCELADA: { bg: 'bg-red-100', text: 'text-red-800' },
      CHECKED_IN: { bg: 'bg-blue-100', text: 'text-blue-800' },
      CHECKED_OUT: { bg: 'bg-gray-100', text: 'text-gray-800' },
    };

    const config = statusConfig[status] || { bg: 'bg-gray-100', text: 'text-gray-800' };
    return (
      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${config.bg} ${config.text}`}>
        {status}
      </span>
    );
  };

  const getPaymentStatusBadge = (status: string) => {
    const statusConfig: Record<string, { bg: string; text: string }> = {
      PAGO: { bg: 'bg-green-100', text: 'text-green-800' },
      PENDENTE: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
      ATRASADO: { bg: 'bg-red-100', text: 'text-red-800' },
      PARCIAL: { bg: 'bg-orange-100', text: 'text-orange-800' },
    };

    const config = statusConfig[status] || { bg: 'bg-gray-100', text: 'text-gray-800' };
    return (
      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${config.bg} ${config.text}`}>
        {status}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
        <span className="ml-2 text-gray-500">Carregando reservas...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Buscar Hóspede
            </label>
            <input
              type="text"
              placeholder="Nome, email ou CPF"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status da Reserva
            </label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="">Todos</option>
              <option value="CONFIRMADA">Confirmada</option>
              <option value="PENDENTE">Pendente</option>
              <option value="CHECKED_IN">Check-in</option>
              <option value="CHECKED_OUT">Check-out</option>
              <option value="CANCELADA">Cancelada</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status do Pagamento
            </label>
            <select
              value={filters.paymentStatus}
              onChange={(e) => setFilters({ ...filters, paymentStatus: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="">Todos</option>
              <option value="PAGO">Pago</option>
              <option value="PENDENTE">Pendente</option>
              <option value="PARCIAL">Parcial</option>
              <option value="ATRASADO">Atrasado</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Data Inicial
            </label>
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Data Final
            </label>
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>
      </div>

      {/* Reservations Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Hóspede
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Reserva
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Período
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Valores
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {reservations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    Nenhuma reserva encontrada
                  </td>
                </tr>
              ) : (
                reservations.map((reservation) => (
                  <tr key={reservation.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {reservation.guestName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {reservation.guestEmail}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">#{reservation.bookingId}</div>
                      <div className="text-sm text-gray-500">Quarto {reservation.roomNumber}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {new Date(reservation.checkIn).toLocaleDateString('pt-BR')}
                      </div>
                      <div className="text-sm text-gray-500">
                        até {new Date(reservation.checkOut).toLocaleDateString('pt-BR')}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        Hospedagem: {formatCurrency(reservation.accommodationValue)}
                      </div>
                      <div className="text-sm text-gray-500">
                        Consumos: {formatCurrency(reservation.consumptionsValue)}
                      </div>
                      <div className="text-sm font-semibold text-gray-900 mt-1">
                        Total: {formatCurrency(reservation.totalValue)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="space-y-1">
                        {getStatusBadge(reservation.status)}
                        {getPaymentStatusBadge(reservation.paymentStatus)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button
                        onClick={() => handleViewDetails(reservation)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Detalhes
                      </button>
                      <button
                        onClick={() => handleGenerateInvoice(reservation)}
                        className="text-green-600 hover:text-green-900"
                      >
                        NF-e
                      </button>
                      <button
                        onClick={() => handleOpenDispute(reservation)}
                        className="text-orange-600 hover:text-orange-900"
                      >
                        Contestar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {showInvoiceModal && selectedReservation && (
        <InvoiceGenerationModal
          reservation={selectedReservation}
          onClose={() => {
            setShowInvoiceModal(false);
            setSelectedReservation(null);
          }}
          onGenerate={() => {
            loadReservations();
            toast.success('Nota fiscal gerada com sucesso!');
          }}
        />
      )}

      {showDisputeModal && selectedReservation && (
        <DisputeModal
          reservation={selectedReservation}
          onClose={() => {
            setShowDisputeModal(false);
            setSelectedReservation(null);
          }}
          onSubmit={() => {
            loadReservations();
            toast.success('Contestação registrada com sucesso!');
          }}
        />
      )}

      {/* Details Modal */}
      {showDetails && selectedReservation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                Detalhes da Reserva #{selectedReservation.bookingId}
              </h2>
              <button
                onClick={() => {
                  setShowDetails(false);
                  setSelectedReservation(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Guest Info */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-3">Informações do Hóspede</h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium text-gray-600">Nome:</span>
                    <span className="ml-2 text-gray-900">{selectedReservation.guestName}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-600">Email:</span>
                    <span className="ml-2 text-gray-900">{selectedReservation.guestEmail}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-600">CPF:</span>
                    <span className="ml-2 text-gray-900">{selectedReservation.guestDocument}</span>
                  </div>
                </div>
              </div>

              {/* Booking Info */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-3">Informações da Reserva</h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium text-gray-600">Quarto:</span>
                    <span className="ml-2 text-gray-900">{selectedReservation.roomNumber}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-600">Check-in:</span>
                    <span className="ml-2 text-gray-900">
                      {new Date(selectedReservation.checkIn).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-600">Check-out:</span>
                    <span className="ml-2 text-gray-900">
                      {new Date(selectedReservation.checkOut).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Financial Info */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-3">Valores</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Hospedagem:</span>
                    <span className="text-gray-900 font-medium">
                      {formatCurrency(selectedReservation.accommodationValue)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Consumos:</span>
                    <span className="text-gray-900 font-medium">
                      {formatCurrency(selectedReservation.consumptionsValue)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-gray-300">
                    <span className="font-semibold text-gray-900">Total:</span>
                    <span className="font-bold text-gray-900">
                      {formatCurrency(selectedReservation.totalValue)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Payment Info */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-3">Pagamento</h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium text-gray-600">Método:</span>
                    <span className="ml-2 text-gray-900">{selectedReservation.paymentMethod}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-600">Status:</span>
                    <span className="ml-2">{getPaymentStatusBadge(selectedReservation.paymentStatus)}</span>
                  </div>
                  {selectedReservation.invoiceNumber && (
                    <div>
                      <span className="font-medium text-gray-600">NF-e:</span>
                      <span className="ml-2 text-gray-900">{selectedReservation.invoiceNumber}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Consumptions */}
            {selectedReservation.consumptions && selectedReservation.consumptions.length > 0 && (
              <div className="mt-6">
                <h3 className="font-semibold text-gray-900 mb-3">Consumos</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead>
                      <tr>
                        <th className="text-left text-xs font-medium text-gray-500 uppercase">Item</th>
                        <th className="text-left text-xs font-medium text-gray-500 uppercase">Qtd</th>
                        <th className="text-right text-xs font-medium text-gray-500 uppercase">Valor</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {selectedReservation.consumptions.map((item: any, index: number) => (
                        <tr key={index}>
                          <td className="py-2 text-sm text-gray-900">{item.description}</td>
                          <td className="py-2 text-sm text-gray-900">{item.quantity}</td>
                          <td className="py-2 text-sm text-gray-900 text-right">
                            {formatCurrency(item.value)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
