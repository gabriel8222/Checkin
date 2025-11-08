"use client";

import { useState, useEffect, useCallback } from 'react';

export interface UserSettings {
  theme: 'light' | 'dark' | 'auto';
  language: 'pt-BR' | 'en-US' | 'es-ES';
  timezone: string;
  dateFormat: 'dd/mm/yyyy' | 'mm/dd/yyyy' | 'yyyy-mm-dd';
  timeFormat: '12h' | '24h';
  notifications: {
    email: boolean;
    push: boolean;
    sound: boolean;
    checkin: boolean;
    checkout: boolean;
    booking: boolean;
    alerts: boolean;
  };
  dashboard: {
    defaultView: 'overview' | 'bookings' | 'revenue' | 'occupancy';
    refreshInterval: number; // em segundos
    showCharts: boolean;
    showKPIs: boolean;
  };
  table: {
    pageSize: 10 | 25 | 50 | 100;
    showPagination: boolean;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
  };
  accessibility: {
    highContrast: boolean;
    reduceMotion: boolean;
    fontSize: 'small' | 'medium' | 'large';
    screenReader: boolean;
  };
  shortcuts: {
    enabled: boolean;
    showHints: boolean;
  };
}

const defaultSettings: UserSettings = {
  theme: 'auto',
  language: 'pt-BR',
  timezone: 'America/Sao_Paulo',
  dateFormat: 'dd/mm/yyyy',
  timeFormat: '24h',
  notifications: {
    email: true,
    push: true,
    sound: true,
    checkin: true,
    checkout: true,
    booking: true,
    alerts: true,
  },
  dashboard: {
    defaultView: 'overview',
    refreshInterval: 30,
    showCharts: true,
    showKPIs: true,
  },
  table: {
    pageSize: 25,
    showPagination: true,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  },
  accessibility: {
    highContrast: false,
    reduceMotion: false,
    fontSize: 'medium',
    screenReader: false,
  },
  shortcuts: {
    enabled: true,
    showHints: true,
  },
};

export function useUserSettings() {
  const [settings, setSettings] = useState<UserSettings>(defaultSettings);
  const [isLoading, setIsLoading] = useState(true);

  // Aplicar configurações em tempo real
  const applySettings = useCallback((newSettings: UserSettings) => {
    // Aplicar tema
    const root = document.documentElement;
    if (newSettings.theme === 'dark' || 
        (newSettings.theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    // Aplicar configurações de acessibilidade
    if (newSettings.accessibility.highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }

    if (newSettings.accessibility.reduceMotion) {
      root.classList.add('reduce-motion');
    } else {
      root.classList.remove('reduce-motion');
    }

    // Aplicar tamanho da fonte
    root.style.fontSize = newSettings.accessibility.fontSize === 'small' ? '14px' : 
                         newSettings.accessibility.fontSize === 'large' ? '18px' : '16px';

    // Definir fuso horário
    if (newSettings.timezone) {
      try {
        Intl.DateTimeFormat().resolvedOptions().timeZone = newSettings.timezone;
      } catch (error) {
        console.warn('Fuso horário não suportado:', newSettings.timezone);
      }
    }

    // Salvar configurações no localStorage
    try {
      localStorage.setItem('user-settings', JSON.stringify(newSettings));
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
    }
  }, []);

  // Carregar configurações do localStorage
  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem('user-settings');
      if (savedSettings) {
        const parsedSettings = JSON.parse(savedSettings);
        const mergedSettings = { ...defaultSettings, ...parsedSettings };
        setSettings(mergedSettings);
        applySettings(mergedSettings);
      } else {
        applySettings(defaultSettings);
      }
    } catch (error) {
      console.error('Erro ao carregar configurações:', error);
      applySettings(defaultSettings);
    } finally {
      setIsLoading(false);
    }
  }, [applySettings]);

  // Salvar configurações no localStorage
  const saveSettings = useCallback((newSettings: Partial<UserSettings>) => {
    const updatedSettings = { ...settings, ...newSettings };
    setSettings(updatedSettings);
    applySettings(updatedSettings);
  }, [settings, applySettings]);

  // Atualizar configuração específica
  const updateSetting = useCallback(<K extends keyof UserSettings>(
    key: K,
    value: UserSettings[K]
  ) => {
    saveSettings({ [key]: value });
  }, [saveSettings]);

  // Atualizar configuração aninhada
  const updateNestedSetting = useCallback(<K extends keyof UserSettings>(
    key: K,
    nestedKey: string,
    value: unknown
  ) => {
    const currentValue = settings[key];
    if (typeof currentValue === 'object' && currentValue !== null) {
      const updatedValue = {
        ...currentValue,
        [nestedKey]: value,
      };
      saveSettings({ [key]: updatedValue });
    }
  }, [settings, saveSettings]);

  // Resetar configurações para padrão
  const resetSettings = useCallback(() => {
    setSettings(defaultSettings);
    applySettings(defaultSettings);
    try {
      localStorage.removeItem('user-settings');
    } catch (error) {
      console.error('Erro ao resetar configurações:', error);
    }
  }, [applySettings]);

  // Exportar configurações
  const exportSettings = useCallback(() => {
    const dataStr = JSON.stringify(settings, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `user-settings-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }, [settings]);

  // Importar configurações
  const importSettings = useCallback((file: File) => {
    return new Promise<void>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedSettings = JSON.parse(e.target?.result as string);
          const validatedSettings = { ...defaultSettings, ...importedSettings };
          setSettings(validatedSettings);
          applySettings(validatedSettings);
          resolve();
        } catch (error) {
          reject(new Error('Arquivo de configurações inválido'));
        }
      };
      reader.onerror = () => reject(new Error('Erro ao ler arquivo'));
      reader.readAsText(file);
    });
  }, [applySettings]);

  // Função para formatar data/hora baseada nas configurações
  const formatDateTime = useCallback((date: Date, options?: Intl.DateTimeFormatOptions) => {
    const defaultOptions: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: settings.timeFormat === '12h',
      timeZone: settings.timezone,
    };

    return new Intl.DateTimeFormat(settings.language, { ...defaultOptions, ...options }).format(date);
  }, [settings.language, settings.timeFormat, settings.timezone]);

  // Função para formatar apenas data
  const formatDate = useCallback((date: Date) => {
    return formatDateTime(date, { hour: undefined, minute: undefined });
  }, [formatDateTime]);

  // Função para formatar apenas hora
  const formatTime = useCallback((date: Date) => {
    return formatDateTime(date, { year: undefined, month: undefined, day: undefined });
  }, [formatDateTime]);

  return {
    settings,
    isLoading,
    saveSettings,
    updateSetting,
    updateNestedSetting,
    resetSettings,
    exportSettings,
    importSettings,
    formatDateTime,
    formatDate,
    formatTime,
  };
} 