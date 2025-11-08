"use client";
import { useState } from 'react';

interface ConnectionErrorProps {
  error: any;
  onRetry?: () => void;
  className?: string;
}

export default function ConnectionError({ error, onRetry, className = '' }: ConnectionErrorProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getErrorType = () => {
    if (error?.code === 'NETWORK_ERROR' || error?.message?.includes('Network Error')) {
      return 'network';
    }
    if (error?.code === 'ECONNABORTED') {
      return 'timeout';
    }
    if (error?.response?.status === 401) {
      return 'auth';
    }
    return 'unknown';
  };

  const getErrorTitle = () => {
    switch (getErrorType()) {
      case 'network':
        return 'Erro de Conectividade';
      case 'timeout':
        return 'Timeout da Conexão';
      case 'auth':
        return 'Erro de Autenticação';
      default:
        return 'Erro de Conexão';
    }
  };

  const getErrorMessage = () => {
    switch (getErrorType()) {
      case 'network':
        return 'Não foi possível conectar ao servidor. Verifique se o backend está rodando.';
      case 'timeout':
        return 'A requisição demorou muito para responder. Tente novamente.';
      case 'auth':
        return 'Sua sessão expirou. Faça login novamente.';
      default:
        return 'Ocorreu um erro inesperado. Tente novamente.';
    }
  };

  const getErrorIcon = () => {
    switch (getErrorType()) {
      case 'network':
        return '🌐';
      case 'timeout':
        return '⏰';
      case 'auth':
        return '🔐';
      default:
        return '❌';
    }
  };

  return (
    <div className={`bg-red-50 border border-red-200 rounded-lg p-4 ${className}`}>
      <div className="flex items-start space-x-3">
        <div className="text-2xl">{getErrorIcon()}</div>
        
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-red-800 mb-2">
            {getErrorTitle()}
          </h3>
          
          <p className="text-red-700 mb-4">
            {getErrorMessage()}
          </p>

          {/* Botões de ação */}
          <div className="flex flex-wrap gap-2 mb-4">
            {onRetry && (
              <button
                onClick={onRetry}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm font-medium"
              >
                Tentar Novamente
              </button>
            )}
            
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors text-sm font-medium"
            >
              {isExpanded ? 'Ocultar Detalhes' : 'Ver Detalhes'}
            </button>
          </div>

          {/* Detalhes técnicos */}
          {isExpanded && (
            <div className="bg-red-100 rounded-md p-3 text-sm">
              <h4 className="font-semibold text-red-800 mb-2">Detalhes Técnicos:</h4>
              <div className="space-y-1 text-red-700">
                <div><strong>Código:</strong> {error?.code || 'N/A'}</div>
                <div><strong>Status:</strong> {error?.response?.status || 'N/A'}</div>
                <div><strong>Mensagem:</strong> {error?.message || 'N/A'}</div>
                {error?.response?.data && (
                  <div><strong>Resposta:</strong> {JSON.stringify(error.response.data, null, 2)}</div>
                )}
              </div>
            </div>
          )}

          {/* Sugestões de solução */}
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
            <h4 className="font-semibold text-yellow-800 mb-2">💡 Sugestões:</h4>
            <ul className="text-sm text-yellow-700 space-y-1">
              {getErrorType() === 'network' && (
                <>
                  <li>• Verifique se o backend está rodando na porta 3001</li>
                  <li>• Execute: <code className="bg-yellow-100 px-1 rounded">cd backend && npm run start:dev</code></li>
                  <li>• Verifique se não há firewall bloqueando a conexão</li>
                </>
              )}
              {getErrorType() === 'timeout' && (
                <>
                  <li>• O servidor pode estar sobrecarregado</li>
                  <li>• Tente novamente em alguns segundos</li>
                  <li>• Verifique a conexão com a internet</li>
                </>
              )}
              {getErrorType() === 'auth' && (
                <>
                  <li>• Sua sessão expirou</li>
                  <li>• Faça login novamente</li>
                  <li>• Verifique se o token está válido</li>
                </>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
