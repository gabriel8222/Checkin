"use client";

import { useState } from 'react';
import { Booking } from '@/hooks/useBookings';

interface BookingActionModalProps {
  booking: Booking | null;
  action: 'checkin' | 'checkout' | 'delete' | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (bookingId: string, action: string, data?: any) => Promise<void>;
}

export default function BookingActionModal({ booking, action, isOpen, onClose, onConfirm }: BookingActionModalProps) {
  const [loading, setLoading] = useState(false);
  const [keyCode, setKeyCode] = useState('');

  if (!isOpen || !booking || !action) return null;

  const getActionInfo = () => {
    switch (action) {
      case 'checkin':
        return {
          title: 'Confirmar Check-in',
          message: `Deseja realizar o check-in do hóspede ${booking.guest?.name}?`,
          buttonText: 'Confirmar Check-in',
          buttonColor: 'bg-green-600 hover:bg-green-700',
          showKeyCode: true,
        };
      case 'checkout':
        return {
          title: 'Confirmar Check-out',
          message: `Deseja realizar o check-out do hóspede ${booking.guest?.name}?`,
          buttonText: 'Confirmar Check-out',
          buttonColor: 'bg-orange-600 hover:bg-orange-700',
          showKeyCode: false,
        };
      case 'delete':
        return {
          title: 'Excluir Reserva',
          message: `Deseja realmente excluir a reserva do hóspede ${booking.guest?.name}? Esta ação não pode ser desfeita.`,
          buttonText: 'Excluir Reserva',
          buttonColor: 'bg-red-600 hover:bg-red-700',
          showKeyCode: false,
        };
      default:
        return {
          title: 'Confirmar Ação',
          message: 'Deseja continuar?',
          buttonText: 'Confirmar',
          buttonColor: 'bg-blue-600 hover:bg-blue-700',
          showKeyCode: false,
        };
    }
  };

  const actionInfo = getActionInfo();

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm(booking.id, action, { keyCode: keyCode || undefined });
      onClose();
    } catch (error) {
      console.error('Erro ao executar ação:', error);
      alert('Erro ao executar ação');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4">
        <div className="p-6">
          <div className="flex items-center mb-4">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
              action === 'checkin' ? 'bg-green-100' :
              action === 'checkout' ? 'bg-orange-100' :
              action === 'delete' ? 'bg-red-100' : 'bg-blue-100'
            }`}>
              {action === 'checkin' && (
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
              {action === 'checkout' && (
                <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              )}
              {action === 'delete' && (
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              )}
            </div>
            <h2 className="text-xl font-bold text-gray-900 ml-4">{actionInfo.title}</h2>
          </div>

          <p className="text-gray-600 mb-6">{actionInfo.message}</p>

          {/* Informações da Reserva */}
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Hóspede:</span>
                <p className="font-medium">{booking.guest?.name}</p>
              </div>
              <div>
                <span className="text-gray-600">Quarto:</span>
                <p className="font-medium">{booking.room?.number}</p>
              </div>
              <div>
                <span className="text-gray-600">Check-in:</span>
                <p className="font-medium">{new Date(booking.checkIn).toLocaleDateString('pt-BR')}</p>
              </div>
              <div>
                <span className="text-gray-600">Check-out:</span>
                <p className="font-medium">{new Date(booking.checkOut).toLocaleDateString('pt-BR')}</p>
              </div>
            </div>
          </div>

          {/* Campo para código da chave (apenas para check-in) */}
          {actionInfo.showKeyCode && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Código da Chave do Quarto
              </label>
              <input
                type="text"
                value={keyCode}
                onChange={(e) => setKeyCode(e.target.value)}
                placeholder="Digite o código da chave (opcional)"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="text-sm text-gray-500 mt-1">
                Este código será usado para codificar a chave via NFC e impressão
              </p>
            </div>
          )}

          {/* Aviso para exclusão */}
          {action === 'delete' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex">
                <svg className="w-5 h-5 text-red-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">Atenção!</h3>
                  <p className="text-sm text-red-700 mt-1">
                    Esta ação irá excluir permanentemente a reserva e todos os dados associados.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              onClick={handleConfirm}
              className={`px-4 py-2 text-white rounded-lg transition-colors disabled:opacity-50 ${actionInfo.buttonColor}`}
              disabled={loading}
            >
              {loading ? 'Processando...' : actionInfo.buttonText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
