"use client";

import React from 'react';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';

interface ShortcutsHelpProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ShortcutsHelp({ isOpen, onClose }: ShortcutsHelpProps) {
  const { shortcuts } = useKeyboardShortcuts();

  if (!isOpen) return null;

  const formatKey = (shortcut: any) => {
    const parts = [];
    if (shortcut.ctrl) parts.push('Ctrl');
    if (shortcut.shift) parts.push('Shift');
    if (shortcut.alt) parts.push('Alt');
    parts.push(shortcut.key);
    return parts.join(' + ');
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40"
        onClick={onClose}
      />
      
      {/* Help Modal */}
      <div className="fixed inset-4 bg-card border border-border rounded-lg shadow-xl z-50 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-2xl font-bold text-foreground">
            Atalhos de Teclado
          </h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(100vh-200px)]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {shortcuts.map((shortcut, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 bg-muted rounded-lg"
              >
                <span className="text-muted-foreground">
                  {shortcut.description}
                </span>
                <kbd className="px-3 py-1 text-sm font-mono bg-background border border-border rounded shadow-sm">
                  {formatKey(shortcut)}
                </kbd>
              </div>
            ))}
          </div>

          {/* Additional Info */}
          <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
              💡 Dica
            </h3>
            <p className="text-blue-800 dark:text-blue-200 text-sm">
              Os atalhos de teclado funcionam em qualquer lugar da aplicação, exceto quando você estiver digitando em campos de texto.
            </p>
          </div>
        </div>
      </div>
    </>
  );
} 