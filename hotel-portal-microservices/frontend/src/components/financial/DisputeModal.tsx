"use client";
import { useState } from 'react';
import { guestReservationsService, GuestReservation } from '@/services/guestReservationsService';
import { toast } from 'sonner';

interface DisputeModalProps {
  reservation: GuestReservation;
  onClose: () => void;
  onSubmit: () => void;
}

export default function DisputeModal({ reservation, onClose, onSubmit }: DisputeModalProps) {
  const [loading, setLoading] = useState(false);
  const [disputeData, setDisputeData] = useState({
    type: 'VALOR',
    category: '',
    description: '',
    requestedValue: 0,
    attachments: [] as File[],
  });

  const handleSubmit = async () => {
    if (!disputeData.category || !disputeData.description) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    try {
      setLoading(true);
      await guestReservationsService.createDispute(reservation.id, disputeData);
      toast.success('Contestação registrada com sucesso!');
      onSubmit();
      onClose();
    } catch (error) {
      console.error('Erro ao criar contestação:', error);
      toast.error('Erro ao registrar contestação');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setDisputeData({ ...disputeData, attachments: files });
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const categories = {
    VALOR: [
      'Cobrança indevida',
      'Valor incorreto',
      'Desconto não aplicado',
      'Serviço não prestado',
      'Dupla cobrança',
    ],
    QUALIDADE: [
      'Qualidade do serviço',
      'Limpeza inadequada',
      'Equipamentos com defeito',
      'Barulho excessivo',
    ],
    CONSUMO: [
      'Item não consumido',
      'Quantidade incorreta',
      'Valor divergente',
    ],
    OUTRO: [
      'Outro motivo',
    ],
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Registrar Contestação</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-6">
          {/* Informações da Reserva */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-3">Informações da Reserva</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Reserva:</span>
                <span className="ml-2 font-medium text-gray-900">#{reservation.bookingId}</span>
              </div>
              <div>
                <span className="text-gray-600">Hóspede:</span>
                <span className="ml-2 font-medium text-gray-900">{reservation.guestName}</span>
              </div>
              <div>
                <span className="text-gray-600">Quarto:</span>
                <span className="ml-2 font-medium text-gray-900">{reservation.roomNumber}</span>
              </div>
              <div>
                <span className="text-gray-600">Valor Total:</span>
                <span className="ml-2 font-medium text-gray-900">
                  {formatCurrency(reservation.totalValue)}
                </span>
              </div>
            </div>
          </div>

          {/* Tipo de Contestação */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tipo de Contestação *
            </label>
            <select
              value={disputeData.type}
              onChange={(e) => setDisputeData({ ...disputeData, type: e.target.value, category: '' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="VALOR">Valor/Cobrança</option>
              <option value="QUALIDADE">Qualidade do Serviço</option>
              <option value="CONSUMO">Consumo</option>
              <option value="OUTRO">Outro</option>
            </select>
          </div>

          {/* Categoria */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Categoria *
            </label>
            <select
              value={disputeData.category}
              onChange={(e) => setDisputeData({ ...disputeData, category: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="">Selecione uma categoria</option>
              {categories[disputeData.type as keyof typeof categories].map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Descrição */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descrição Detalhada *
            </label>
            <textarea
              value={disputeData.description}
              onChange={(e) => setDisputeData({ ...disputeData, description: e.target.value })}
              rows={5}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="Descreva detalhadamente o motivo da contestação..."
            />
          </div>

          {/* Valor Solicitado */}
          {disputeData.type === 'VALOR' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Valor Solicitado para Estorno/Desconto
              </label>
              <input
                type="number"
                step="0.01"
                value={disputeData.requestedValue}
                onChange={(e) => setDisputeData({ ...disputeData, requestedValue: parseFloat(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                placeholder="0.00"
              />
            </div>
          )}

          {/* Anexos */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Anexos (Fotos, documentos, etc.)
            </label>
            <input
              type="file"
              multiple
              onChange={handleFileChange}
              accept="image/*,.pdf,.doc,.docx"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            {disputeData.attachments.length > 0 && (
              <div className="mt-2 text-sm text-gray-600">
                {disputeData.attachments.length} arquivo(s) selecionado(s)
              </div>
            )}
          </div>

          {/* Aviso */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800">
                  Atenção
                </h3>
                <div className="mt-2 text-sm text-yellow-700">
                  <p>
                    Todas as contestações serão analisadas pela equipe financeira.
                    O prazo para resposta é de até 5 dias úteis.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex items-center justify-end space-x-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Enviando...' : 'Registrar Contestação'}
          </button>
        </div>
      </div>
    </div>
  );
}




