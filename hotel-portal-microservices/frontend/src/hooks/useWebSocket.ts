"use client";

import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

interface WebSocketConfig {
  url: string;
  reconnectAttempts?: number;
  reconnectInterval?: number;
  maxReconnectInterval?: number;
  heartbeatInterval?: number;
}

interface WebSocketState {
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  reconnect: () => void;
  disconnect: () => void;
}

export function useWebSocket(config: WebSocketConfig): WebSocketState {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const socketRef = useRef<Socket | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const maxReconnectAttempts = config.reconnectAttempts || 5;
  const reconnectInterval = config.reconnectInterval || 1000;
  const maxReconnectInterval = config.maxReconnectInterval || 30000;
  const heartbeatInterval = config.heartbeatInterval || 30000;

  const connect = useCallback(() => {
    if (socketRef.current?.connected) {
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      socketRef.current = io(config.url, {
        transports: ['websocket', 'polling'],
        timeout: 20000,
        forceNew: true,
        reconnection: true,
        reconnectionAttempts: maxReconnectAttempts,
        reconnectionDelay: reconnectInterval,
        maxReconnectionDelay: maxReconnectInterval,
      });

      socketRef.current.on('connect', () => {
        console.log('🔗 WebSocket conectado');
        setIsConnected(true);
        setIsConnecting(false);
        setError(null);
        reconnectAttemptsRef.current = 0;
      });

      socketRef.current.on('disconnect', (reason) => {
        console.log('🔌 WebSocket desconectado:', reason);
        setIsConnected(false);
        setIsConnecting(false);
        
        if (reason === 'io server disconnect') {
          // Desconexão iniciada pelo servidor
          setError('Servidor desconectou a conexão');
        } else if (reason === 'io client disconnect') {
          // Desconexão iniciada pelo cliente
          setError(null);
        } else {
          // Desconexão por erro de rede
          setError('Erro de conexão com o servidor');
        }
      });

      socketRef.current.on('connect_error', (err) => {
        console.error('❌ Erro de conexão WebSocket:', err);
        setIsConnecting(false);
        setError(`Erro de conexão: ${err.message}`);
        
        if (reconnectAttemptsRef.current < maxReconnectAttempts) {
          reconnectAttemptsRef.current++;
          setTimeout(() => {
            console.log(`🔄 Tentativa de reconexão ${reconnectAttemptsRef.current}/${maxReconnectAttempts}`);
            connect();
          }, reconnectInterval * reconnectAttemptsRef.current);
        }
      });

      socketRef.current.on('error', (err) => {
        console.error('❌ Erro WebSocket:', err);
        setError(`Erro: ${err.message}`);
      });

    } catch (err) {
      console.error('❌ Erro ao criar conexão WebSocket:', err);
      setIsConnecting(false);
      setError('Erro ao inicializar conexão');
    }
  }, [config.url, maxReconnectAttempts, reconnectInterval, maxReconnectInterval]);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    setIsConnected(false);
    setIsConnecting(false);
    setError(null);
    reconnectAttemptsRef.current = 0;
  }, []);

  const reconnect = useCallback(() => {
    disconnect();
    setTimeout(connect, 100);
  }, [connect, disconnect]);

  // Heartbeat para manter conexão ativa
  useEffect(() => {
    if (!isConnected || !socketRef.current) return;

    const heartbeat = setInterval(() => {
      if (socketRef.current?.connected) {
        socketRef.current.emit('ping');
      }
    }, heartbeatInterval);

    return () => clearInterval(heartbeat);
  }, [isConnected, heartbeatInterval]);

  // Conectar na montagem do componente
  useEffect(() => {
    connect();

    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  return {
    isConnected,
    isConnecting,
    error,
    reconnect,
    disconnect,
  };
}

// Hook para emitir eventos
export function useWebSocketEmit() {
  const socketRef = useRef<Socket | null>(null);

  const emit = useCallback((event: string, data?: any) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit(event, data);
    } else {
      console.warn('WebSocket não está conectado');
    }
  }, []);

  const setSocket = useCallback((socket: Socket | null) => {
    socketRef.current = socket;
  }, []);

  return { emit, setSocket };
}

// Hook para escutar eventos
export function useWebSocketListener(event: string, callback: (data: any) => void) {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!socketRef.current) return;

    socketRef.current.on(event, callback);

    return () => {
      if (socketRef.current) {
        socketRef.current.off(event, callback);
      }
    };
  }, [event, callback]);

  const setSocket = useCallback((socket: Socket | null) => {
    socketRef.current = socket;
  }, []);

  return { setSocket };
} 