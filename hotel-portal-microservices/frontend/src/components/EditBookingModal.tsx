import React, { useState, useEffect } from 'react';
import { Booking, UpdateBookingStatusData } from '../services/bookingsService';

interface EditBookingModalProps {
  booking: Booking | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (bookingId: string, data: UpdateBookingStatusData) => Promise<void>;
  onAssignRoom?: (bookingId: string, quartoNumero: string, tipoQuarto?: string) => Promise<void>;
}

export const EditBookingModal: React.FC<EditBookingModalProps> = ({
  booking,
  isOpen,
  onClose,
  onSave,
  onAssignRoom,
}) => {
  const [formData, setFormData] = useState<UpdateBookingStatusData>({
    status: '',
    dadosAdicionais: {},
  });
  const [quartoNumero, setQuartoNumero] = useState('');
  const [tipoQuarto, setTipoQuarto] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (booking) {
      setFormData({
        status: booking.statusHospedagem,
        dadosAdicionais: {},
      });
      setQuartoNumero(booking.quartoNumero || '');
      setTipoQuarto(booking.tipoQuarto || '');
    }
  }, [booking]);

  if (!isOpen || !booking) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Se o quarto foi alterado e existe a função onAssignRoom, chama ela
      if (onAssignRoom && quartoNumero !== booking.quartoNumero && quartoNumero.trim()) {
        await onAssignRoom(booking.id, quartoNumero, tipoQuarto);
      }
      
      // Atualiza o status se foi alterado
      if (formData.status !== booking.statusHospedagem) {
        await onSave(booking.id, formData);
      }
      
      onClose();
    } catch (error) {
      console.error('Erro ao atualizar reserva:', error);
      // Re-throw para ser tratado pelo componente pai
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-neutral-200">
          <h2 className="text-xl font-bold text-neutral-900">
            Editar Reserva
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
        <form onSubmit={handleSubmit} className="p-6 space-y-6 flex-1 overflow-y-auto">
          {/* Informações do Hóspede (Somente Leitura) */}
          <div className="bg-neutral-50 rounded-xl p-4">
            <h3 className="text-lg font-semibold text-neutral-900 mb-3">Hóspede</h3>
            <div className="space-y-2">
              <div>
                <label className="text-sm font-medium text-neutral-600">Nome</label>
                <p className="text-neutral-900">{booking.usuario.nome}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-600">Email</label>
                <p className="text-neutral-900">{booking.usuario.email}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-600">Quarto Atual</label>
                <p className="text-neutral-900 font-semibold">{booking.quartoNumero || 'Não atribuído'}</p>
              </div>
            </div>
          </div>

          {/* Editar Quarto */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Número do Quarto
            </label>
            <input
              type="text"
              value={quartoNumero}
              onChange={(e) => setQuartoNumero(e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
              placeholder="Digite o número do quarto"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Tipo do Quarto
            </label>
            <input
              type="text"
              value={tipoQuarto}
              onChange={(e) => setTipoQuarto(e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
              placeholder="Ex: Standard, Luxo, Suíte"
            />
          </div>

          {/* Status da Reserva */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Status da Reserva
            </label>
            <select
              value={formData.status}
              onChange={(e) => handleInputChange('status', e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
              required
            >
              <option value="">Selecione um status</option>
              <option value="reservada">Reservada</option>
              <option value="checkin">Check-in</option>
              <option value="checkout">Check-out</option>
              <option value="cancelada">Cancelada</option>
            </select>
          </div>

          {/* Observações */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Observações
            </label>
            <textarea
              value={formData.dadosAdicionais?.observacoes || ''}
              onChange={(e) => handleInputChange('dadosAdicionais', {
                ...formData.dadosAdicionais,
                observacoes: e.target.value
              })}
              rows={3}
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
              placeholder="Adicione observações sobre a reserva..."
            />
          </div>

          {/* Data de Check-in Efetivo (se status for checkin) */}
          {formData.status === 'checkin' && (
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Data/Hora do Check-in Efetivo
              </label>
              <input
                type="datetime-local"
                value={formData.dadosAdicionais?.dataCheckinEfetivo || ''}
                onChange={(e) => handleInputChange('dadosAdicionais', {
                  ...formData.dadosAdicionais,
                  dataCheckinEfetivo: e.target.value
                })}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
              />
            </div>
          )}

          {/* Data de Check-out Efetivo (se status for checkout) */}
          {formData.status === 'checkout' && (
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Data/Hora do Check-out Efetivo
              </label>
              <input
                type="datetime-local"
                value={formData.dadosAdicionais?.dataCheckoutEfetivo || ''}
                onChange={(e) => handleInputChange('dadosAdicionais', {
                  ...formData.dadosAdicionais,
                  dataCheckoutEfetivo: e.target.value
                })}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
              />
            </div>
          )}
        </form>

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
            onClick={handleSubmit}
            disabled={loading || !formData.status}
            className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Salvando...' : 'Salvar Alterações'}
          </button>
        </div>
      </div>
    </div>
  );
};
