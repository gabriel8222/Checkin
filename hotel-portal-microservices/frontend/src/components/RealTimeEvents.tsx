"use client";
import { useState, useEffect, useRef } from 'react';
import { RealTimeEvent, websocketService } from '@/services/websocketService';
import { useAuth } from '@/store/auth';
import { useUserProfile } from '@/hooks/useUserProfile';

interface RealTimeEventsProps {
  className?: string;
}

export default function RealTimeEvents({ className = '' }: RealTimeEventsProps) {
  const [events, setEvents] = useState<RealTimeEvent[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const { user } = useAuth();
  const { userProfile, loading: profileLoading } = useUserProfile();
  const eventsEndRef = useRef<HTMLDivElement>(null);

  // Determinar hotelId: priorizar userProfile, depois user do auth, depois fallback
  const hotelId = userProfile?.hotel?.id || user?.hotel?.id || 'default-hotel-id';

  useEffect(() => {
    if (profileLoading) {
      console.log('⏳ Carregando perfil do usuário...');
      return;
    }

    if (!hotelId) {
      console.log('❌ Hotel ID não encontrado. Usuário:', user, 'Perfil:', userProfile);
      return;
    }

    const token = localStorage.getItem('hotel-portal-token');
    if (!token) {
      console.log('❌ Token não encontrado no localStorage');
      return;
    }

    console.log('🔌 Iniciando conexão WebSocket...');
    console.log('🏨 Hotel ID:', hotelId);
    console.log('👤 Usuário:', userProfile?.email || user?.email);

    // Conectar ao WebSocket
    websocketService.connect(hotelId, token);

    // Escutar eventos
    const unsubscribeEvent = websocketService.onEvent((event) => {
      console.log('📡 Novo evento recebido:', event);
      setEvents(prev => {
        // Garantir que não há eventos duplicados
        const existingEvent = prev.find(e => e.id === event.id);
        if (existingEvent) {
          console.log('⚠️ Evento duplicado ignorado:', event.id);
          return prev;
        }
        return [event, ...prev.slice(0, 49)]; // Manter máximo 50 eventos
      });
    });

    // Escutar mudanças de conexão
    const unsubscribeConnection = websocketService.onConnectionChange((connected) => {
      console.log('🔗 Status da conexão WebSocket:', connected ? 'Conectado' : 'Desconectado');
      setIsConnected(connected);
    });

    // Carregar eventos recentes
    const recentEvents = websocketService.getEventHistory;
    if (recentEvents.length > 0) {
      // Garantir que não há eventos duplicados
      const uniqueEvents = recentEvents.filter((event, index, self) => 
        index === self.findIndex(e => e.id === event.id)
      );
      setEvents(uniqueEvents);
    }

    return () => {
      console.log('🔌 Desconectando WebSocket...');
      unsubscribeEvent();
      unsubscribeConnection();
      websocketService.disconnect();
    };
  }, [hotelId, profileLoading]);

  useEffect(() => {
    // Scroll para o final quando novos eventos chegarem
    if (eventsEndRef.current) {
      eventsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [events]);

  const getEventIcon = (type: RealTimeEvent['type']) => {
    switch (type) {
      case 'checkin': return '✅';
      case 'checkout': return '🚪';
      case 'reserva': return '📋';
      case 'quarto_disponivel': return '🏠';
      case 'pagamento': return '💳';
      case 'consumo': return '🍽️';
      case 'sistema': return '⚙️';
      default: return '📢';
    }
  };

  const getEventColor = (priority: RealTimeEvent['priority']) => {
    switch (priority) {
      case 'high': return 'bg-red-50 border-red-200 text-red-800';
      case 'medium': return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'low': return 'bg-blue-50 border-blue-200 text-blue-800';
      default: return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  const formatTime = (timestamp: Date) => {
    return new Date(timestamp).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const clearEvents = () => {
    setEvents([]);
  };

  if (profileLoading) {
    return (
      <div className={`bg-gray-50 border border-gray-200 rounded-lg p-4 ${className}`}>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-gray-700">Eventos em Tempo Real</h3>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-500">Carregando...</span>
          </div>
        </div>
        <p className="text-sm text-gray-500">Carregando informações do usuário...</p>
      </div>
    );
  }

  if (!hotelId) {
    return (
      <div className={`bg-gray-50 border border-gray-200 rounded-lg p-4 ${className}`}>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-gray-700">Eventos em Tempo Real</h3>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
            <span className="text-sm text-gray-500">Erro</span>
          </div>
        </div>
        <p className="text-sm text-gray-500">
          Hotel ID não encontrado. Verifique se o usuário está associado a um hotel.
        </p>
        <div className="mt-2 text-xs text-gray-400">
          <p>Usuário: {userProfile?.email || user?.email}</p>
          <p>Hotel: {userProfile?.hotel?.name || 'Não encontrado'}</p>
        </div>
      </div>
    );
  }

  if (!isConnected) {
    return (
      <div className={`bg-gray-50 border border-gray-200 rounded-lg p-4 ${className}`}>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-gray-700">Eventos em Tempo Real</h3>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-500">Desconectado</span>
          </div>
        </div>
        <p className="text-sm text-gray-500">Conectando ao servidor...</p>
      </div>
    );
  }

  return (
    <div className={`bg-white border border-gray-200 rounded-lg shadow-sm h-full flex flex-col ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100 flex-shrink-0">
        <div className="flex items-center space-x-3">
          <h3 className="text-lg font-semibold text-gray-800">Eventos em Tempo Real</h3>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-green-600 font-medium">Conectado</span>
          </div>
          <span className="text-sm text-gray-500">({events.length})</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={clearEvents}
            className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors"
          >
            Limpar
          </button>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors"
          >
            {isExpanded ? 'Recolher' : 'Expandir'}
          </button>
        </div>
      </div>

      {/* Eventos */}
      <div className={`flex-1 overflow-hidden transition-all duration-300 ${isExpanded ? 'max-h-96' : 'max-h-64'}`}>
        <div className="overflow-y-auto p-4 space-y-3 h-full">
          {events.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-2">📡</div>
              <p className="text-gray-500 text-sm">Aguardando eventos...</p>
              <p className="text-gray-400 text-xs mt-1">Os eventos aparecerão aqui automaticamente</p>
            </div>
          ) : (
            events.map((event, index) => (
              <div
                key={`${event.id}-${index}`}
                className={`p-3 rounded-lg border ${getEventColor(event.priority)} transition-all duration-200 hover:shadow-sm`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3 flex-1 min-w-0">
                    <div className="text-lg mt-0.5 flex-shrink-0">{getEventIcon(event.type)}</div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm mb-1 truncate">{event.title}</h4>
                      <p className="text-xs opacity-90 leading-relaxed line-clamp-2">{event.message}</p>
                      {event.data && (
                        <div className="mt-2 text-xs opacity-75">
                          <details className="cursor-pointer">
                            <summary className="hover:opacity-100">Ver detalhes</summary>
                            <pre className="mt-1 p-2 bg-black bg-opacity-10 rounded text-xs overflow-x-auto">
                              {JSON.stringify(event.data, null, 2)}
                            </pre>
                          </details>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-xs opacity-70 ml-2 whitespace-nowrap flex-shrink-0">
                    {formatTime(event.timestamp)}
                  </div>
                </div>
              </div>
            ))
          )}
          <div ref={eventsEndRef} />
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 py-2 border-t border-gray-100 bg-gray-50 rounded-b-lg flex-shrink-0">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              <span>Alta</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
              <span>Média</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Baixa</span>
            </div>
          </div>
          <span>Atualizado em tempo real</span>
        </div>
      </div>
    </div>
  );
}
