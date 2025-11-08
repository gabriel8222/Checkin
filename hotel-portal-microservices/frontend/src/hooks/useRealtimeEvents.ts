"use client";

import { useState, useEffect, useCallback } from 'react';
import { useWebSocket } from './useWebSocket';

export interface RealtimeEvent {
  id: string;
  type: 'checkin' | 'checkout' | 'payment' | 'alert' | 'maintenance' | 'dashboard-update' | 'hospedagem-update' | 'pagamento-update';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  timestamp: number;
  data?: any;
}

export function useRealtimeEvents() {
  const [events, setEvents] = useState<RealtimeEvent[]>([]);
  const [notifications, setNotifications] = useState<RealtimeEvent[]>([]);
  const [systemAlerts, setSystemAlerts] = useState<RealtimeEvent[]>([]);

  const { isConnected, isConnecting, error, reconnect } = useWebSocket({
    url: 'http://localhost:3000/hotel-portal',
    reconnectAttempts: 5,
    reconnectInterval: 1000,
    maxReconnectInterval: 30000,
    heartbeatInterval: 30000,
  });

  const addEvent = useCallback((event: Omit<RealtimeEvent, 'id' | 'timestamp'>) => {
    const newEvent: RealtimeEvent = {
      ...event,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
    };

    setEvents(prev => [newEvent, ...prev.slice(0, 49)]); // Manter apenas os últimos 50 eventos
  }, []);

  const addNotification = useCallback((notification: Omit<RealtimeEvent, 'id' | 'timestamp'>) => {
    const newNotification: RealtimeEvent = {
      ...notification,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
    };

    setNotifications(prev => [newNotification, ...prev.slice(0, 19)]); // Manter apenas os últimos 20
  }, []);

  const addSystemAlert = useCallback((alert: Omit<RealtimeEvent, 'id' | 'timestamp'>) => {
    const newAlert: RealtimeEvent = {
      ...alert,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
    };

    setSystemAlerts(prev => [newAlert, ...prev.slice(0, 9)]); // Manter apenas os últimos 10
  }, []);

  const clearEvents = useCallback(() => {
    setEvents([]);
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const clearSystemAlerts = useCallback(() => {
    setSystemAlerts([]);
  }, []);

  const removeEvent = useCallback((eventId: string) => {
    setEvents(prev => prev.filter(event => event.id !== eventId));
  }, []);

  const removeNotification = useCallback((notificationId: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== notificationId));
  }, []);

  const removeSystemAlert = useCallback((alertId: string) => {
    setSystemAlerts(prev => prev.filter(alert => alert.id !== alertId));
  }, []);

  // Simular eventos de teste quando WebSocket não está conectado
  useEffect(() => {
    if (!isConnected && !isConnecting) {
      const testEvents = [
        {
          type: 'checkin' as const,
          title: 'Novo Check-in',
          message: 'João Silva fez check-in no quarto 101',
          priority: 'medium' as const,
        },
        {
          type: 'payment' as const,
          title: 'Pagamento Aprovado',
          message: 'Pagamento de R$ 250,00 aprovado via cartão',
          priority: 'low' as const,
        },
        {
          type: 'alert' as const,
          title: 'Quarto Disponível',
          message: 'Quarto 205 foi liberado e está disponível',
          priority: 'high' as const,
        },
      ];

      // Adicionar eventos de teste com delay
      testEvents.forEach((event, index) => {
        setTimeout(() => {
          addEvent(event);
        }, index * 2000); // 2 segundos entre cada evento
      });
    }
  }, [isConnected, isConnecting, addEvent]);

  return {
    events,
    notifications,
    systemAlerts,
    isConnected,
    isConnecting,
    error,
    reconnect,
    addEvent,
    addNotification,
    addSystemAlert,
    clearEvents,
    clearNotifications,
    clearSystemAlerts,
    removeEvent,
    removeNotification,
    removeSystemAlert,
  };
} 