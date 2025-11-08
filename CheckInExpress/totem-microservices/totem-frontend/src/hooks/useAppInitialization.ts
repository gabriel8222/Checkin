// Hook para gerenciar a inicialização do aplicativo
import { useState, useEffect } from 'react';
import { useTotemConfig } from '../contexts';
import { storageService } from '../services';

interface AppInitializationState {
  isInitializing: boolean;
  isConfigured: boolean;
  error: string | null;
  totemId: string | null;
}

/**
 * Hook personalizado para gerenciar a inicialização do app
 * Verifica se o totem está configurado e gerencia o estado de inicialização
 */
export const useAppInitialization = () => {
  const { config, isLoading, isConfigured, reloadConfiguration } = useTotemConfig();
  
  const [initState, setInitState] = useState<AppInitializationState>({
    isInitializing: true,
    isConfigured: false,
    error: null,
    totemId: null,
  });

  useEffect(() => {
    initializeApp();
  }, []);

  // Atualiza o estado quando a configuração mudar
  useEffect(() => {
    if (!isLoading) {
      setInitState((prev) => ({
        ...prev,
        isInitializing: false,
        isConfigured,
        totemId: config?.totemId || null,
      }));
    }
  }, [isLoading, isConfigured, config]);

  /**
   * Inicializa o aplicativo
   */
  const initializeApp = async () => {
    try {
      console.log('[useAppInitialization] Iniciando verificação de configuração...');
      
      setInitState((prev) => ({
        ...prev,
        isInitializing: true,
        error: null,
      }));

      // Verifica se o totem está configurado
      const configured = await storageService.isTotemConfigured();
      console.log('[useAppInitialization] Totem configurado:', configured);

      if (configured) {
        // Carrega a configuração
        const savedConfig = await storageService.getTotemConfig();
        console.log('[useAppInitialization] Configuração carregada:', {
          totemId: savedConfig?.totemId,
          hotelId: savedConfig?.hotelId,
          hotelName: savedConfig?.hotelName,
        });

        // Recarrega no contexto
        await reloadConfiguration();
      } else {
        console.log('[useAppInitialization] Totem não configurado - primeira inicialização');
        
        // Gera ID do totem mesmo sem configuração completa
        const totemId = await storageService.getOrGenerateTotemId();
        console.log('[useAppInitialization] ID do totem gerado/recuperado:', totemId);
      }

      setInitState((prev) => ({
        ...prev,
        isInitializing: false,
        isConfigured: configured,
      }));

      console.log('[useAppInitialization] Inicialização concluída');
    } catch (error) {
      console.error('[useAppInitialization] Erro durante inicialização:', error);
      
      setInitState((prev) => ({
        ...prev,
        isInitializing: false,
        error: 'Erro ao inicializar aplicativo',
      }));
    }
  };

  /**
   * Força recarga da configuração
   */
  const forceReload = async () => {
    await initializeApp();
  };

  return {
    ...initState,
    forceReload,
    config,
  };
};

export default useAppInitialization;

