// Context para gerenciar o estado global da configuração do totem
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { TotemConfig, TotemConfigState, HotelInfo } from '../types';
import configService from '../services/config.service';

// Interface para o contexto
interface TotemConfigContextData {
  // Estado
  config: TotemConfig | null;
  isLoading: boolean;
  isConfigured: boolean;
  
  // Ações
  configureTotem: (hotelInfo: HotelInfo, apiKey: string) => Promise<void>;
  resetConfiguration: () => Promise<void>;
  updateApiKey: (newApiKey: string) => Promise<void>;
  reloadConfiguration: () => Promise<void>;
  getTotemId: () => Promise<string>;
  getApiKey: () => Promise<string | null>;
  getHotelId: () => Promise<string | null>;
}

// Cria o contexto
const TotemConfigContext = createContext<TotemConfigContextData | undefined>(undefined);

// Provider
interface TotemConfigProviderProps {
  children: ReactNode;
}

export const TotemConfigProvider: React.FC<TotemConfigProviderProps> = ({ children }) => {
  const [state, setState] = useState<TotemConfigState>({
    config: null,
    isLoading: true,
    isConfigured: false,
  });

  // Carrega a configuração ao montar o componente
  useEffect(() => {
    loadConfiguration();
  }, []);

  /**
   * Carrega a configuração do totem
   */
  const loadConfiguration = async () => {
    try {
      setState((prev) => ({ ...prev, isLoading: true }));
      
      const config = await configService.getConfiguration();
      const isConfigured = config !== null && config.isConfigured === true;

      setState({
        config,
        isLoading: false,
        isConfigured,
      });

      console.log('[TotemConfigContext] Configuração carregada:', {
        isConfigured,
        totemId: config?.totemId,
        hotelId: config?.hotelId,
      });
    } catch (error) {
      console.error('[TotemConfigContext] Erro ao carregar configuração:', error);
      setState({
        config: null,
        isLoading: false,
        isConfigured: false,
      });
    }
  };

  /**
   * Configura o totem com um hotel
   */
  const configureTotem = async (hotelInfo: HotelInfo, apiKey: string) => {
    try {
      setState((prev) => ({ ...prev, isLoading: true }));

      const config = await configService.configureTotem(hotelInfo, apiKey);

      setState({
        config,
        isLoading: false,
        isConfigured: true,
      });

      console.log('[TotemConfigContext] Totem configurado com sucesso:', {
        totemId: config.totemId,
        hotelId: config.hotelId,
      });
    } catch (error) {
      console.error('[TotemConfigContext] Erro ao configurar totem:', error);
      setState((prev) => ({ ...prev, isLoading: false }));
      throw error;
    }
  };

  /**
   * Reseta a configuração do totem
   */
  const resetConfiguration = async () => {
    try {
      setState((prev) => ({ ...prev, isLoading: true }));

      await configService.resetConfiguration();

      setState({
        config: null,
        isLoading: false,
        isConfigured: false,
      });

      console.log('[TotemConfigContext] Configuração resetada');
    } catch (error) {
      console.error('[TotemConfigContext] Erro ao resetar configuração:', error);
      setState((prev) => ({ ...prev, isLoading: false }));
      throw error;
    }
  };

  /**
   * Atualiza a API Key
   */
  const updateApiKey = async (newApiKey: string) => {
    try {
      setState((prev) => ({ ...prev, isLoading: true }));

      await configService.updateApiKey(newApiKey);

      // Recarrega a configuração após atualizar
      await loadConfiguration();

      console.log('[TotemConfigContext] API Key atualizada');
    } catch (error) {
      console.error('[TotemConfigContext] Erro ao atualizar API Key:', error);
      setState((prev) => ({ ...prev, isLoading: false }));
      throw error;
    }
  };

  /**
   * Recarrega a configuração
   */
  const reloadConfiguration = async () => {
    await loadConfiguration();
  };

  /**
   * Obtém o ID do totem
   */
  const getTotemId = async (): Promise<string> => {
    return await configService.getTotemId();
  };

  /**
   * Obtém a API Key
   */
  const getApiKey = async (): Promise<string | null> => {
    return await configService.getApiKey();
  };

  /**
   * Obtém o ID do hotel
   */
  const getHotelId = async (): Promise<string | null> => {
    return await configService.getHotelId();
  };

  // Valor do contexto
  const contextValue: TotemConfigContextData = {
    config: state.config,
    isLoading: state.isLoading,
    isConfigured: state.isConfigured,
    configureTotem,
    resetConfiguration,
    updateApiKey,
    reloadConfiguration,
    getTotemId,
    getApiKey,
    getHotelId,
  };

  return (
    <TotemConfigContext.Provider value={contextValue}>
      {children}
    </TotemConfigContext.Provider>
  );
};

/**
 * Hook para usar o contexto de configuração
 */
export const useTotemConfig = (): TotemConfigContextData => {
  const context = useContext(TotemConfigContext);

  if (!context) {
    throw new Error('useTotemConfig deve ser usado dentro de um TotemConfigProvider');
  }

  return context;
};

export default TotemConfigContext;

