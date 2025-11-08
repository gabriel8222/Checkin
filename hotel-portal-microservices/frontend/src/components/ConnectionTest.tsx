"use client";
import { useState } from 'react';
import api from '@/services/api';

export default function ConnectionTest() {
  const [status, setStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const testConnection = async () => {
    setStatus('testing');
    setMessage('Testando conexão...');

    try {
      const response = await api.get('/health');
      setStatus('success');
      setMessage(`Conexão OK! Backend respondeu: ${response.status}`);
    } catch (error: any) {
      setStatus('error');
      if (error.code === 'NETWORK_ERROR') {
        setMessage('Erro de rede: Backend não está rodando ou não acessível');
      } else if (error.response) {
        setMessage(`Erro ${error.response.status}: ${error.response.data?.message || 'Erro desconhecido'}`);
      } else {
        setMessage(`Erro: ${error.message}`);
      }
    }
  };

  return (
    <div className="bg-white rounded-lg p-4 border border-neutral-200">
      <h3 className="text-lg font-semibold mb-2">Teste de Conexão</h3>
      <button
        onClick={testConnection}
        disabled={status === 'testing'}
        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
      >
        {status === 'testing' ? 'Testando...' : 'Testar Conexão'}
      </button>
      
      {message && (
        <div className={`mt-2 p-2 rounded text-sm ${
          status === 'success' ? 'bg-green-100 text-green-800' :
          status === 'error' ? 'bg-red-100 text-red-800' :
          'bg-blue-100 text-blue-800'
        }`}>
          {message}
        </div>
      )}
    </div>
  );
} 