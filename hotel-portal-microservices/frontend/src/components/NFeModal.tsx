'use client';

import { useState } from 'react';
import { X, AlertCircle, FileText, Download } from 'lucide-react';

interface NFeModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: any;
  onGenerateNFe: (transactionId: string, observacoes: string) => Promise<void>;
}

export default function NFeModal({
  isOpen,
  onClose,
  transaction,
  onGenerateNFe,
}: NFeModalProps) {
  const [observacoes, setObservacoes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !transaction) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await onGenerateNFe(transaction.id, observacoes);
      onClose();
      setObservacoes('');
    } catch (err: any) {
      setError(err.message || 'Erro ao gerar NF-e');
    } finally {
      setIsLoading(false);
    }
  };

  const hasNFe = transaction.nfeNumero && transaction.nfeStatus === 'gerada';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">
            {hasNFe ? 'NF-e Gerada' : 'Gerar NF-e'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={24} />
          </button>
        </div>

        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-medium text-gray-900 mb-2">Detalhes da Transação</h3>
          <div className="space-y-1 text-sm text-gray-600">
            <p><span className="font-medium">Descrição:</span> {transaction.descricao}</p>
            <p><span className="font-medium">Valor:</span> R$ {transaction.valor.toFixed(2)}</p>
            <p><span className="font-medium">Data:</span> {new Date(transaction.dataTransacao).toLocaleDateString('pt-BR')}</p>
            <p><span className="font-medium">Categoria:</span> {transaction.categoria}</p>
            {hasNFe && (
              <>
                <p><span className="font-medium">NF-e Número:</span> {transaction.nfeNumero}</p>
                <p><span className="font-medium">Status NF-e:</span> 
                  <span className="ml-1 px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                    {transaction.nfeStatus}
                  </span>
                </p>
              </>
            )}
          </div>
        </div>

        {hasNFe ? (
          <div className="space-y-4">
            <div className="p-4 bg-green-50 border border-green-200 rounded-md">
              <div className="flex items-center">
                <FileText className="text-green-500 mr-2" size={20} />
                <span className="text-green-700 font-medium">NF-e gerada com sucesso!</span>
              </div>
              <p className="text-green-600 text-sm mt-1">
                A nota fiscal eletrônica foi gerada e está disponível para download.
              </p>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                Fechar
              </button>
              <button
                type="button"
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center"
                onClick={() => {
                  // Aqui você pode implementar o download da NF-e
                  window.open(transaction.nfeUrl, '_blank');
                }}
              >
                <Download size={16} className="mr-2" />
                Baixar NF-e
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="observacoes" className="block text-sm font-medium text-gray-700 mb-2">
                Observações da NF-e
              </label>
              <textarea
                id="observacoes"
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                placeholder="Observações adicionais para a NF-e (opcional)"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
              />
            </div>

            {error && (
              <div className="flex items-center p-3 bg-red-50 border border-red-200 rounded-md">
                <AlertCircle className="text-red-500 mr-2" size={20} />
                <span className="text-red-700 text-sm">{error}</span>
              </div>
            )}

            <div className="flex items-center justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
                disabled={isLoading}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Gerando NF-e...
                  </>
                ) : (
                  <>
                    <FileText size={16} className="mr-2" />
                    Gerar NF-e
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
