import React, { useState } from 'react';
import { Booking } from '../services/bookingsService';

interface DeleteBookingModalProps {
  booking: Booking | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (bookingId: string) => Promise<void>;
}

export const DeleteBookingModal: React.FC<DeleteBookingModalProps> = ({
  booking,
  isOpen,
  onClose,
  onConfirm,
}) => {
  const [loading, setLoading] = useState(false);

  if (!isOpen || !booking) return null;

  const handleConfirm = async () => {
    setLoading(true);
    
    try {
      await onConfirm(booking.id);
      onClose();
    } catch (error) {
      console.error('Erro ao excluir reserva:', error);
      // Re-throw para ser tratado pelo componente pai
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-neutral-200">
          <h2 className="text-xl font-bold text-red-600">
            Confirmar Exclusão
          </h2>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-600 transition-colors"
            disabled={loading}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex-1 overflow-y-auto">
          <div className="flex items-center mb-4">
            <div className="flex-shrink-0">
              <svg className="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-lg font-medium text-neutral-900">
                Excluir Reserva
              </h3>
              <p className="text-sm text-neutral-500">
                Esta ação não pode ser desfeita.
              </p>
            </div>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <h4 className="text-sm font-medium text-red-800 mb-2">
              Reserva que será excluída:
            </h4>
            <div className="text-sm text-red-700 space-y-1">
              <p><strong>Hóspede:</strong> {booking.usuario.nome}</p>
              <p><strong>Email:</strong> {booking.usuario.email}</p>
              <p><strong>Quarto:</strong> {booking.quartoNumero}</p>
              <p><strong>Status:</strong> {booking.statusHospedagem}</p>
            </div>
          </div>

          <p className="text-sm text-neutral-600">
            Tem certeza que deseja excluir esta reserva? Esta ação removerá permanentemente todos os dados associados à reserva, incluindo pagamentos e consumos.
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end p-6 border-t border-neutral-200 space-x-3 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 text-neutral-600 hover:text-neutral-800 font-medium transition-colors"
            disabled={loading}
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            disabled={loading}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Excluindo...' : 'Sim, Excluir Reserva'}
          </button>
        </div>
      </div>
    </div>
  );
};
