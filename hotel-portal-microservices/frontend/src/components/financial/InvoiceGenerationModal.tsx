"use client";
import { useState } from 'react';
import { guestReservationsService, GuestReservation } from '@/services/guestReservationsService';
import { toast } from 'sonner';

interface InvoiceGenerationModalProps {
  reservation: GuestReservation;
  onClose: () => void;
  onGenerate: () => void;
}

export default function InvoiceGenerationModal({ reservation, onClose, onGenerate }: InvoiceGenerationModalProps) {
  const [loading, setLoading] = useState(false);
  const [invoiceData, setInvoiceData] = useState({
    customerName: reservation.guestName,
    customerDocument: reservation.guestDocument,
    customerEmail: reservation.guestEmail,
    description: `Hospedagem - Quarto ${reservation.roomNumber}`,
    additionalInfo: '',
    includeConsumptions: true,
  });

  const handleGenerate = async () => {
    try {
      setLoading(true);
      await guestReservationsService.generateInvoice(reservation.id, invoiceData);
      toast.success('Nota fiscal gerada com sucesso!');
      onGenerate();
      onClose();
    } catch (error) {
      console.error('Erro ao gerar nota fiscal:', error);
      toast.error('Erro ao gerar nota fiscal');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Gerar Nota Fiscal</h2>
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
          {/* Resumo da Reserva */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-3">Resumo da Reserva</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Reserva:</span>
                <span className="ml-2 font-medium text-gray-900">#{reservation.bookingId}</span>
              </div>
              <div>
                <span className="text-gray-600">Quarto:</span>
                <span className="ml-2 font-medium text-gray-900">{reservation.roomNumber}</span>
              </div>
              <div>
                <span className="text-gray-600">Hospedagem:</span>
                <span className="ml-2 font-medium text-gray-900">
                  {formatCurrency(reservation.accommodationValue)}
                </span>
              </div>
              <div>
                <span className="text-gray-600">Consumos:</span>
                <span className="ml-2 font-medium text-gray-900">
                  {formatCurrency(reservation.consumptionsValue)}
                </span>
              </div>
              <div className="col-span-2 pt-2 border-t border-gray-300">
                <span className="text-gray-600 font-semibold">Valor Total:</span>
                <span className="ml-2 font-bold text-gray-900">
                  {formatCurrency(reservation.totalValue)}
                </span>
              </div>
            </div>
          </div>

          {/* Dados do Cliente */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Dados do Cliente</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome Completo
                </label>
                <input
                  type="text"
                  value={invoiceData.customerName}
                  onChange={(e) => setInvoiceData({ ...invoiceData, customerName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  CPF/CNPJ
                </label>
                <input
                  type="text"
                  value={invoiceData.customerDocument}
                  onChange={(e) => setInvoiceData({ ...invoiceData, customerDocument: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={invoiceData.customerEmail}
                  onChange={(e) => setInvoiceData({ ...invoiceData, customerEmail: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>
          </div>

          {/* Descrição da Nota */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descrição
            </label>
            <input
              type="text"
              value={invoiceData.description}
              onChange={(e) => setInvoiceData({ ...invoiceData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          {/* Informações Adicionais */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Informações Adicionais (opcional)
            </label>
            <textarea
              value={invoiceData.additionalInfo}
              onChange={(e) => setInvoiceData({ ...invoiceData, additionalInfo: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="Observações ou informações adicionais..."
            />
          </div>

          {/* Opções */}
          <div>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={invoiceData.includeConsumptions}
                onChange={(e) => setInvoiceData({ ...invoiceData, includeConsumptions: e.target.checked })}
                className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
              />
              <span className="text-sm text-gray-700">
                Incluir detalhamento de consumos na nota fiscal
              </span>
            </label>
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
            onClick={handleGenerate}
            disabled={loading}
            className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Gerando...' : 'Gerar NF-e'}
          </button>
        </div>
      </div>
    </div>
  );
}




