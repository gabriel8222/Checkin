"use client";

import { useEffect } from 'react';
import { useNotificationStore } from '@/store/notifications';

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function useNotifications() {
  const { notifications, unreadCount, addNotification, removeNotification, markAsRead, markAllAsRead, clearAll } = useNotificationStore();

  // Simular notificações em tempo real com mais variedade
  useEffect(() => {
    const interval = setInterval(() => {
      const shouldAddNotification = Math.random() < 0.15; // 15% chance a cada 10 segundos
      
      if (shouldAddNotification) {
        const mockNotifications = [
          {
            type: 'success' as const,
            title: 'Novo Check-in Realizado',
            message: 'Maria Santos fez check-in no quarto 305 - Suite Premium',
            action: {
              label: 'Ver detalhes',
              onClick: () => console.log('Ver detalhes do check-in'),
            },
          },
          {
            type: 'success' as const,
            title: 'Pagamento Aprovado',
            message: 'Pagamento da reserva #12345 foi aprovado via PIX',
            action: {
              label: 'Ver transação',
              onClick: () => console.log('Ver transação'),
            },
          },
          {
            type: 'warning' as const,
            title: 'Check-out Atrasado',
            message: 'Quarto 412 deveria ter feito check-out às 11:00 - 2h de atraso',
            action: {
              label: 'Contatar hóspede',
              onClick: () => console.log('Contatar hóspede'),
            },
          },
          {
            type: 'warning' as const,
            title: 'Quarto Precisa de Limpeza',
            message: 'Quarto 208 foi liberado e precisa de limpeza urgente',
            action: {
              label: 'Marcar como limpo',
              onClick: () => console.log('Marcar como limpo'),
            },
          },
          {
            type: 'info' as const,
            title: 'Manutenção Programada',
            message: 'Quarto 108 será fechado para manutenção às 15:00',
            action: {
              label: 'Ver cronograma',
              onClick: () => console.log('Ver cronograma'),
            },
          },
          {
            type: 'info' as const,
            title: 'Novo Hóspede Cadastrado',
            message: 'Carlos Oliveira foi cadastrado no sistema',
            action: {
              label: 'Ver perfil',
              onClick: () => console.log('Ver perfil'),
            },
          },
          {
            type: 'error' as const,
            title: 'Sistema de Pagamento',
            message: 'Problema detectado no gateway de pagamento - PagSeguro',
            action: {
              label: 'Ver status',
              onClick: () => console.log('Ver status'),
            },
          },
          {
            type: 'error' as const,
            title: 'Falha na Integração',
            message: 'Erro na sincronização com sistema externo',
            action: {
              label: 'Tentar novamente',
              onClick: () => console.log('Tentar novamente'),
            },
          },
        ];

        const randomNotification = mockNotifications[Math.floor(Math.random() * mockNotifications.length)];
        
        addNotification({
          ...randomNotification,
          id: Date.now().toString(),
          timestamp: new Date(),
          read: false,
        });
      }
    }, 10000); // Aumentado para 10 segundos

    return () => clearInterval(interval);
  }, [addNotification]);

  return {
    notifications,
    unreadCount,
    addNotification,
    removeNotification,
    markAsRead,
    markAllAsRead,
    clearAll,
  };
} 