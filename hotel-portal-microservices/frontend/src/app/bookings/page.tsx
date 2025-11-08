"use client";
import Layout from '@/components/Layout';
import { useAuth } from '@/store/auth';
import { useBookings, Booking } from '@/hooks/useBookings';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import BookingViewModal from '@/components/modals/BookingViewModal';
import BookingEditModal from '@/components/modals/BookingEditModal';
import BookingActionModal from '@/components/modals/BookingActionModal';

export default function BookingsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [filters, setFilters] = useState({
    status: '',
    guestName: '',
    roomNumber: '',
  });
  const [pendingApprovals, setPendingApprovals] = useState<Booking[]>([]);
  const [showApprovals, setShowApprovals] = useState(false);
  
  // Estados dos modais
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [actionType, setActionType] = useState<'checkin' | 'checkout' | 'delete' | null>(null);

  const {
    bookings,
    loading,
    error,
    total,
    currentPage,
    setCurrentPage,
    fetchBookings,
    updateBooking,
    deleteBooking,
    checkIn,
    checkOut,
  } = useBookings(filters);

  useEffect(() => {
    if (!user) return;
    fetchBookings();
    fetchPendingApprovals();
  }, [user, filters]);

  const fetchPendingApprovals = async () => {
    try {
      const response = await fetch('/api/v1/bookings/pending-approvals', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('hotel-portal-token')}`,
          'Content-Type': 'application/json',
        },
      });
      if (response.ok) {
        const data = await response.json();
        setPendingApprovals(data);
      }
    } catch (error) {
      console.error('Erro ao buscar autorizações pendentes:', error);
    }
  };

  const handleApprove = async (bookingId: string) => {
    try {
      const response = await fetch(`/api/v1/bookings/${bookingId}/approve`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('hotel-portal-token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          approvedBy: user?.id,
          notes: 'Aprovado via interface web',
        }),
      });
      
      if (response.ok) {
        await fetchPendingApprovals();
        await fetchBookings();
        alert('Reserva aprovada com sucesso!');
      } else {
        alert('Erro ao aprovar reserva');
      }
    } catch (error) {
      console.error('Erro ao aprovar reserva:', error);
      alert('Erro ao aprovar reserva');
    }
  };

  const handleReject = async (bookingId: string) => {
    const reason = prompt('Motivo da rejeição:');
    if (!reason) return;

    try {
      const response = await fetch(`/api/v1/bookings/${bookingId}/reject`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('hotel-portal-token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          rejectedBy: user?.id,
          rejectionReason: reason,
        }),
      });
      
      if (response.ok) {
        await fetchPendingApprovals();
        await fetchBookings();
        alert('Reserva rejeitada com sucesso!');
      } else {
        alert('Erro ao rejeitar reserva');
      }
    } catch (error) {
      console.error('Erro ao rejeitar reserva:', error);
      alert('Erro ao rejeitar reserva');
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleViewBooking = (booking: Booking) => {
    setSelectedBooking(booking);
    setViewModalOpen(true);
  };

  const handleEditBooking = (booking: Booking) => {
    setSelectedBooking(booking);
    setEditModalOpen(true);
  };

  const handleActionBooking = (booking: Booking, action: 'checkin' | 'checkout' | 'delete') => {
    setSelectedBooking(booking);
    setActionType(action);
    setActionModalOpen(true);
  };

  const handleSaveBooking = async (bookingData: any) => {
    try {
      await updateBooking(bookingData.id, bookingData);
      alert('Reserva atualizada com sucesso!');
    } catch (error) {
      console.error('Erro ao atualizar reserva:', error);
      alert('Erro ao atualizar reserva');
    }
  };

  const handleConfirmAction = async (bookingId: string, action: string, data?: any) => {
    try {
      let response;
      
      if (action === 'checkin') {
        response = await fetch(`/api/v1/bookings/${bookingId}/checkin`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('hotel-portal-token')}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ keyCode: data?.keyCode }),
        });
      } else if (action === 'checkout') {
        response = await fetch(`/api/v1/bookings/${bookingId}/checkout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('hotel-portal-token')}`,
            'Content-Type': 'application/json',
          },
        });
      } else if (action === 'delete') {
        response = await fetch(`/api/v1/bookings/${bookingId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('hotel-portal-token')}`,
            'Content-Type': 'application/json',
          },
        });
      }
      
      if (response?.ok) {
        await fetchBookings();
        alert(`Ação ${action} executada com sucesso!`);
      } else {
        alert(`Erro ao executar ação ${action}`);
      }
    } catch (error) {
      console.error(`Erro ao executar ação ${action}:`, error);
      alert(`Erro ao executar ação ${action}`);
    }
  };

  const handleDeleteBooking = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta reserva?')) {
      try {
        await deleteBooking(id);
      } catch (error) {
        console.error('Error deleting booking:', error);
      }
    }
  };

  const handleCheckIn = async (id: string) => {
    try {
      await checkIn(id, { checkInTime: new Date().toISOString() });
    } catch (error) {
      console.error('Error checking in:', error);
    }
  };

  const handleCheckOut = async (id: string) => {
    try {
      await checkOut(id, { checkOutTime: new Date().toISOString() });
    } catch (error) {
      console.error('Error checking out:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'checked-in': return 'bg-blue-100 text-blue-800';
      case 'checked-out': return 'bg-gray-100 text-gray-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Pendente';
      case 'confirmed': return 'Confirmada';
      case 'checked-in': return 'Check-in realizado';
      case 'checked-out': return 'Check-out realizado';
      case 'cancelled': return 'Cancelada';
      default: return status;
    }
  };

  if (loading) {
    return <Layout><div className="py-20 text-center text-neutral-400">Carregando reservas...</div></Layout>;
  }

  if (error) {
    return <Layout><div className="py-20 text-center text-red-400">{error}</div></Layout>;
  }

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-primary-dark mb-2">Reservas</h1>
        <p className="text-neutral-600">Gerencie todas as reservas do hotel</p>
      </div>

      {/* Pending Approvals Alert */}
      {pendingApprovals.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-6 w-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-lg font-medium text-red-800">
                  {pendingApprovals.length} Autorização{pendingApprovals.length > 1 ? 'ões' : ''} Pendente{pendingApprovals.length > 1 ? 's' : ''}
                </h3>
                <p className="text-red-600">Há reservas aguardando sua aprovação</p>
              </div>
            </div>
            <button
              onClick={() => setShowApprovals(!showApprovals)}
              className="bg-red-100 hover:bg-red-200 text-red-800 px-4 py-2 rounded-lg font-medium transition-colors"
            >
              {showApprovals ? 'Ocultar' : 'Ver Detalhes'}
            </button>
          </div>

          {showApprovals && (
            <div className="mt-4">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-red-200">
                  <thead className="bg-red-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                        Hóspede
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                        Quarto
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                        Check-in
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                        Check-out
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                        Valor
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-red-200">
                    {pendingApprovals.map((booking) => (
                      <tr key={booking.id} className="hover:bg-red-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{booking.guest?.name || 'N/A'}</div>
                          <div className="text-sm text-gray-500">{booking.guest?.email}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{booking.room?.number}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{new Date(booking.checkIn).toLocaleDateString()}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{new Date(booking.checkOut).toLocaleDateString()}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">R$ {booking.totalAmount.toFixed(2)}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleApprove(booking.id)}
                              className="text-green-600 hover:text-green-800 bg-green-100 hover:bg-green-200 px-3 py-1 rounded"
                            >
                              Aprovar
                            </button>
                            <button
                              onClick={() => handleReject(booking.id)}
                              className="text-red-600 hover:text-red-800 bg-red-100 hover:bg-red-200 px-3 py-1 rounded"
                            >
                              Rejeitar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl p-6 mb-8 shadow-sm border border-neutral-100">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">Status</label>
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="">Todos os status</option>
                <option value="pending">Pendente</option>
                <option value="confirmed">Confirmada</option>
                <option value="checked-in">Check-in realizado</option>
                <option value="checked-out">Check-out realizado</option>
                <option value="cancelled">Cancelada</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">Nome do hóspede</label>
            <input
              type="text"
              value={filters.guestName}
              onChange={(e) => handleFilterChange('guestName', e.target.value)}
              placeholder="Digite o nome..."
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">Número do quarto</label>
            <input
              type="text"
              value={filters.roomNumber}
              onChange={(e) => handleFilterChange('roomNumber', e.target.value)}
              placeholder="Digite o número..."
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          <div className="flex items-end">
            <button 
              onClick={() => fetchBookings()}
              className="w-full bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors"
            >
              Filtrar
            </button>
          </div>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-xl shadow-sm border border-neutral-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-100 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-neutral-800">Lista de Reservas</h2>
          <span className="text-sm text-neutral-500">Total: {total} reservas</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-neutral-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Hóspede</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Quarto</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Check-in</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Check-out</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Valor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {bookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-neutral-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-neutral-900">{booking.guest?.name || 'N/A'}</div>
                  <div className="text-sm text-neutral-500">{booking.guest?.email}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-neutral-900">{booking.room?.number}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-neutral-900">{new Date(booking.checkIn).toLocaleDateString()}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-neutral-900">{new Date(booking.checkOut).toLocaleDateString()}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(booking.status)}`}>
                    {getStatusText(booking.status)}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-neutral-900">R$ {booking.totalAmount.toFixed(2)}</div>
                </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleViewBooking(booking)}
                        className="text-primary hover:text-primary-dark"
                        title="Ver detalhes"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleEditBooking(booking)}
                        className="text-blue-600 hover:text-blue-800"
                        title="Editar reserva"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      {booking.status === 'confirmed' && (
                        <button
                          onClick={() => handleActionBooking(booking, 'checkin')}
                          className="text-green-600 hover:text-green-800"
                          title="Fazer check-in"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </button>
                      )}
                      {booking.status === 'checked-in' && (
                        <button
                          onClick={() => handleActionBooking(booking, 'checkout')}
                          className="text-orange-600 hover:text-orange-800"
                          title="Fazer check-out"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                          </svg>
                        </button>
                      )}
                      <button
                        onClick={() => handleActionBooking(booking, 'delete')}
                        className="text-red-600 hover:text-red-800"
                        title="Excluir reserva"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {bookings.length === 0 && (
          <div className="px-6 py-12 text-center text-neutral-500">
            Nenhuma reserva encontrada
          </div>
        )}
      </div>

      {/* Pagination */}
      {total > 10 && (
        <div className="mt-6 flex justify-center">
          <div className="flex space-x-2">
            <button
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-50"
            >
              Anterior
            </button>
            <span className="px-3 py-2 text-sm text-neutral-700">
              Página {currentPage} de {Math.ceil(total / 10)}
            </span>
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage >= Math.ceil(total / 10)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-50"
            >
              Próxima
            </button>
          </div>
        </div>
      )}

      {/* Modais */}
      <BookingViewModal
        booking={selectedBooking}
        isOpen={viewModalOpen}
        onClose={() => {
          setViewModalOpen(false);
          setSelectedBooking(null);
        }}
      />

      <BookingEditModal
        booking={selectedBooking}
        isOpen={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedBooking(null);
        }}
        onSave={handleSaveBooking}
      />

      <BookingActionModal
        booking={selectedBooking}
        action={actionType}
        isOpen={actionModalOpen}
        onClose={() => {
          setActionModalOpen(false);
          setSelectedBooking(null);
          setActionType(null);
        }}
        onConfirm={handleConfirmAction}
      />
    </Layout>
  );
}
