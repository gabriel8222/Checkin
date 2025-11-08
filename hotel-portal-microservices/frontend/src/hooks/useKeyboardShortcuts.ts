"use client";

import { useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';

interface ShortcutConfig {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  action: () => void;
  description: string;
}

export function useKeyboardShortcuts() {
  const router = useRouter();
  const notificationRef = useRef<{ open: () => void } | null>(null);
  const themeRef = useRef<{ toggle: () => void } | null>(null);
  const helpRef = useRef<{ open: () => void } | null>(null);
  const searchRef = useRef<{ focus: () => void } | null>(null);

  const shortcuts: ShortcutConfig[] = [
    {
      key: 'g',
      ctrl: true,
      action: () => router.push('/dashboard'),
      description: 'Ir para Dashboard',
    },
    {
      key: 'r',
      ctrl: true,
      action: () => router.push('/bookings'),
      description: 'Ir para Reservas',
    },
    {
      key: 'c',
      ctrl: true,
      action: () => router.push('/manual-checkin'),
      description: 'Ir para Check-in Manual',
    },
    {
      key: 'n',
      ctrl: true,
      action: () => {
        notificationRef.current?.open();
      },
      description: 'Abrir Notificações',
    },
    {
      key: 't',
      ctrl: true,
      action: () => {
        themeRef.current?.toggle();
      },
      description: 'Alternar Tema',
    },
    {
      key: 'f',
      ctrl: true,
      action: () => {
        searchRef.current?.focus();
      },
      description: 'Busca Global',
    },
    {
      key: '?',
      action: () => {
        helpRef.current?.open();
      },
      description: 'Mostrar Ajuda',
    },
    {
      key: 'Escape',
      action: () => {
        // Fechar modais/notificações
        console.log('Fechar modais');
      },
      description: 'Fechar Modais',
    },
  ];

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Ignorar se estiver em um input ou textarea
    if (
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLTextAreaElement ||
      event.target instanceof HTMLSelectElement
    ) {
      return;
    }

    const pressedKey = event.key.toLowerCase();
    const ctrlPressed = event.ctrlKey || event.metaKey;
    const shiftPressed = event.shiftKey;
    const altPressed = event.altKey;

    for (const shortcut of shortcuts) {
      const keyMatch = shortcut.key.toLowerCase() === pressedKey;
      const ctrlMatch = shortcut.ctrl === undefined || shortcut.ctrl === ctrlPressed;
      const shiftMatch = shortcut.shift === undefined || shortcut.shift === shiftPressed;
      const altMatch = shortcut.alt === undefined || shortcut.alt === altPressed;

      if (keyMatch && ctrlMatch && shiftMatch && altMatch) {
        event.preventDefault();
        shortcut.action();
        break;
      }
    }
  }, [shortcuts]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  return {
    shortcuts,
    setNotificationRef: (ref: any) => { notificationRef.current = ref; },
    setThemeRef: (ref: any) => { themeRef.current = ref; },
    setHelpRef: (ref: any) => { helpRef.current = ref; },
    setSearchRef: (ref: any) => { searchRef.current = ref; },
  };
} 