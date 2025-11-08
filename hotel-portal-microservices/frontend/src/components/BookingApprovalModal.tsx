"use client";

import { useState } from 'react';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { Booking } from '@/services/bookingsService';

interface BookingApprovalModalProps {
  isOpen: boolean;
  booking: Booking | null;
  onClose: () => void;
  onApprove: (bookingId: string, observacoes?: string) => Promise<void>;
  onReject: (bookingId: string, motivoRejeicao: string) => Promise<void>;
  onAssignRoom: (bookingId: string, quartoNumero: string, tipoQuarto?: string) => Promise<void>;
  onCheckin?: (bookingId: string) => Promise<void>;
}

export default function BookingApprovalModal({
  isOpen,
  booking,
  onClose,
  onApprove,
  onReject,
  onAssignRoom,
  onCheckin,
}: BookingApprovalModalProps) {
  const [action, setAction] = useState<'approve' | 'reject' | 'assign-room' | 'checkin' | null>(null);
  const [observacoes, setObservacoes] = useState('');
  const [motivoRejeicao, setMotivoRejeicao] = useState('');
  const [quartoNumero, setQuartoNumero] = useState('');
  const [tipoQuarto, setTipoQuarto] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen || !booking) return null;

  const handleAction = async () => {
    if (!action) return;

    setLoading(true);
    try {
      switch (action) {
        case 'approve':
          await onApprove(booking.id, observacoes);
          break;
        case 'reject':
          if (!motivoRejeicao.trim()) {
            alert('Por favor, informe o motivo da rejeição');
            return;
          }
          await onReject(booking.id, motivoRejeicao);
          break;
        case 'assign-room':
          if (!quartoNumero.trim()) {
            alert('Por favor, informe o número do quarto');
            return;
          }
          await onAssignRoom(booking.id, quartoNumero, tipoQuarto);
          break;
        case 'checkin':
          if (onCheckin) {
            await onCheckin(booking.id);
          }
          break;
      }
      handleClose();
    } catch (error) {
      console.error('Erro ao executar ação:', error);
      alert('Erro ao executar ação. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setAction(null);
    setObservacoes('');
    setMotivoRejeicao('');
    setQuartoNumero('');
    setTipoQuarto('');
    setLoading(false);
    onClose();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pendente':
        return 'bg-yellow-100 text-yellow-800';
      case 'aprovada':
        return 'bg-blue-100 text-blue-800';
      case 'confirmada':
        return 'bg-green-100 text-green-800';
      case 'ativa':
        return 'bg-green-100 text-green-800';
      case 'rejeitada':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pendente':
        return 'Pendente de Aprovação';
      case 'aprovada':
        return 'Aprovada';
      case 'confirmada':
        return 'Confirmada';
      case 'ativa':
        return 'Ativa';
      case 'rejeitada':
        return 'Rejeitada';
      default:
        return status;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-300 rounded-lg w-full max-w-2xl max-h-[90vh] flex flex-col shadow-xl">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 flex-shrink-0">
          <h2 className="text-xl font-bold text-gray-900">
            Gerenciar Reserva - {booking.usuario?.nome || 'Hóspede'}
          </h2>
          <button
            onClick={handleClose}
            className="text-gray-500 hover:text-gray-700 text-xl font-bold"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <h3 className="font-semibold text-gray-700 mb-2">Informações do Hóspede</h3>
              <div className="space-y-2 text-sm">
                <p><span className="font-medium">Nome:</span> {booking.usuario?.nome || '-'}</p>
                <p><span className="font-medium">Email:</span> {booking.usuario?.email || '-'}</p>
                <p><span className="font-medium">Telefone:</span> {booking.usuario?.telefone || '-'}</p>
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-gray-700 mb-2">Detalhes da Reserva</h3>
              <div className="space-y-2 text-sm">
                <p><span className="font-medium">Check-in:</span> {booking.dataCheckin ? formatDate(booking.dataCheckin) : '-'}</p>
                <p><span className="font-medium">Check-out:</span> {booking.dataCheckout ? formatDate(booking.dataCheckout) : '-'}</p>
                <p><span className="font-medium">Quarto:</span> {booking.quartoNumero || 'Não atribuído'}</p>
                <p><span className="font-medium">Valor:</span> R$ {booking.valorReserva ? Number(booking.valorReserva).toFixed(2) : '0.00'}</p>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="font-semibold text-gray-700 mb-2">Status Atual</h3>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(booking.statusHospedagem)}`}>
              {getStatusText(booking.statusHospedagem)}
            </span>
          </div>

          <div className="mb-6">
            <h3 className="font-semibold text-gray-700 mb-4">Ações Disponíveis</h3>
            
            {booking.statusHospedagem === 'pendente' && (
              <div className="space-y-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-green-700 mb-2">✅ Aprovar Reserva</h4>
                  <p className="text-sm text-gray-600 mb-3">
                    Aprove esta solicitação de reserva. O hóspede será notificado.
                  </p>
                  <div className="space-y-2">
                    <Input
                      type="text"
                      placeholder="Observações (opcional)"
                      value={observacoes}
                      onChange={(e) => setObservacoes(e.target.value)}
                      className="w-full"
                    />
                    <Button
                      onClick={() => setAction('approve')}
                      disabled={loading}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      {loading ? 'Processando...' : 'Aprovar Reserva'}
                    </Button>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-red-700 mb-2">❌ Rejeitar Reserva</h4>
                  <p className="text-sm text-gray-600 mb-3">
                    Rejeite esta solicitação de reserva. O hóspede será notificado.
                  </p>
                  <div className="space-y-2">
                    <Input
                      type="text"
                      placeholder="Motivo da rejeição *"
                      value={motivoRejeicao}
                      onChange={(e) => setMotivoRejeicao(e.target.value)}
                      className="w-full"
                      required
                    />
                    <Button
                      onClick={() => setAction('reject')}
                      disabled={loading || !motivoRejeicao.trim()}
                      className="bg-red-600 hover:bg-red-700 text-white"
                    >
                      {loading ? 'Processando...' : 'Rejeitar Reserva'}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {booking.statusHospedagem === 'aprovada' && (
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-blue-700 mb-2">🏠 Atribuir Quarto</h4>
                <p className="text-sm text-gray-600 mb-3">
                  Atribua um quarto específico a esta reserva aprovada.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Input
                    type="text"
                    placeholder="Número do quarto *"
                    value={quartoNumero}
                    onChange={(e) => setQuartoNumero(e.target.value)}
                    className="w-full"
                    required
                  />
                  <Input
                    type="text"
                    placeholder="Tipo do quarto (opcional)"
                    value={tipoQuarto}
                    onChange={(e) => setTipoQuarto(e.target.value)}
                    className="w-full"
                  />
                </div>
                <Button
                  onClick={() => setAction('assign-room')}
                  disabled={loading || !quartoNumero.trim()}
                  className="bg-blue-600 hover:bg-blue-700 text-white mt-3"
                >
                  {loading ? 'Processando...' : 'Atribuir Quarto'}
                </Button>
              </div>
            )}

            {booking.statusHospedagem === 'confirmada' && (
              <div className="border border-green-200 rounded-lg p-4 bg-green-50">
                <h4 className="font-medium text-green-700 mb-2">✅ Reserva Confirmada</h4>
                <p className="text-sm text-green-600">
                  Esta reserva já foi aprovada e o quarto foi atribuído. O hóspede pode fazer o check-in.
                </p>
              </div>
            )}

            {booking.statusHospedagem === 'ativa' && (
              <div className="space-y-4">
                <div className="border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-700 mb-2">🏠 Alterar Quarto</h4>
                  <p className="text-sm text-gray-600 mb-3">
                    Altere o quarto atribuído a esta reserva ativa.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Input
                      type="text"
                      placeholder="Novo número do quarto *"
                      value={quartoNumero}
                      onChange={(e) => setQuartoNumero(e.target.value)}
                      className="w-full"
                      required
                    />
                    <Input
                      type="text"
                      placeholder="Tipo do quarto (opcional)"
                      value={tipoQuarto}
                      onChange={(e) => setTipoQuarto(e.target.value)}
                      className="w-full"
                    />
                  </div>
                  <Button
                    onClick={() => setAction('assign-room')}
                    disabled={loading || !quartoNumero.trim()}
                    className="bg-blue-600 hover:bg-blue-700 text-white mt-3"
                  >
                    {loading ? 'Processando...' : 'Alterar Quarto'}
                  </Button>
                </div>

                <div className="border border-green-200 rounded-lg p-4">
                  <h4 className="font-medium text-green-700 mb-2">✅ Fazer Check-in</h4>
                  <p className="text-sm text-gray-600 mb-3">
                    Confirme o check-in do hóspede.
                  </p>
                  <Button
                    onClick={() => setAction('checkin')}
                    disabled={loading}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    {loading ? 'Processando...' : 'Confirmar Check-in'}
                  </Button>
                </div>
              </div>
            )}

            {booking.statusHospedagem === 'rejeitada' && (
              <div className="border border-red-200 rounded-lg p-4 bg-red-50">
                <h4 className="font-medium text-red-700 mb-2">❌ Reserva Rejeitada</h4>
                <p className="text-sm text-red-600">
                  Esta reserva foi rejeitada. O hóspede foi notificado.
                </p>
                {booking.motivoRejeicao && (
                  <p className="text-sm text-red-600 mt-2">
                    <span className="font-medium">Motivo:</span> {booking.motivoRejeicao}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {action && (
          <div className="flex items-center justify-end space-x-2 p-6 border-t border-gray-200 flex-shrink-0">
            <Button
              onClick={handleClose}
              className="bg-gray-500 hover:bg-gray-600 text-white"
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleAction}
              disabled={loading}
              className={
                action === 'approve' ? 'bg-green-600 hover:bg-green-700 text-white' :
                action === 'reject' ? 'bg-red-600 hover:bg-red-700 text-white' :
                'bg-blue-600 hover:bg-blue-700 text-white'
              }
            >
              {loading ? 'Processando...' : 'Confirmar'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
