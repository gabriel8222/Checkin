"use client";
import { useState, useEffect } from 'react';
import { useAuth } from '@/store/auth';
import { websocketService } from '@/services/websocketService';

export default function WebSocketDebug() {
  const { user } = useAuth();
  const [debugInfo, setDebugInfo] = useState<any>({});

  useEffect(() => {
    const info = {
      user: user,
      hotelId: user?.hotel?.id,
      token: typeof window !== 'undefined' ? localStorage.getItem('hotel-portal-token') : null,
      websocketConnected: websocketService.isConnectedStatus,
      eventHistory: websocketService.getEventHistory.length,
    };
    
    setDebugInfo(info);
    console.log('🔍 Debug Info:', info);
  }, [user]);

  if (!user) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
        <h3 className="text-lg font-semibold text-yellow-800 mb-2">Debug: Usuário não autenticado</h3>
        <p className="text-yellow-700">Faça login para ver as informações de debug</p>
      </div>
    );
  }

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
      <h3 className="text-lg font-semibold text-blue-800 mb-2">Debug: Informações do WebSocket</h3>
      
      <div className="space-y-2 text-sm">
        <div>
          <strong>Usuário:</strong> {user.email}
        </div>
        <div>
          <strong>Hotel:</strong> {user.hotel?.nomeHotel || 'N/A'}
        </div>
        <div>
          <strong>Hotel ID:</strong> {user.hotel?.id || 'N/A'}
        </div>
        <div>
          <strong>Token:</strong> {debugInfo.token ? 'Presente' : 'Ausente'}
        </div>
        <div>
          <strong>WebSocket Conectado:</strong> {debugInfo.websocketConnected ? '✅ Sim' : '❌ Não'}
        </div>
        <div>
          <strong>Eventos no Histórico:</strong> {debugInfo.eventHistory}
        </div>
      </div>

      <div className="mt-4">
        <button
          onClick={() => {
            if (user.hotel?.id) {
              const token = localStorage.getItem('hotel-portal-token');
              if (token) {
                console.log('🔌 Reconectando WebSocket...');
                websocketService.disconnect();
                setTimeout(() => {
                  websocketService.connect(user.hotel.id, token);
                }, 1000);
              }
            }
          }}
          className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
        >
          Reconectar WebSocket
        </button>
      </div>
    </div>
  );
}
