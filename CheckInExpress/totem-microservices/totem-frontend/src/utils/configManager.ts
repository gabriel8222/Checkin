// Utilitários para gerenciamento de configuração do totem
import { Alert } from 'react-native';
import { configService, storageService } from '../services';

/**
 * Gerenciador de configuração do totem
 * Fornece funções auxiliares para gerenciar a configuração
 */
export class ConfigManager {
  /**
   * Reseta a configuração com confirmação do usuário
   */
  static async resetConfigurationWithConfirmation(
    onSuccess?: () => void,
    onCancel?: () => void
  ): Promise<void> {
    Alert.alert(
      'Resetar Configuração',
      'Tem certeza que deseja resetar a configuração do totem? Esta ação não pode ser desfeita.',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
          onPress: () => {
            console.log('[ConfigManager] Reset cancelado');
            onCancel?.();
          },
        },
        {
          text: 'Resetar',
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('[ConfigManager] Resetando configuração...');
              await configService.resetConfiguration();
              console.log('[ConfigManager] Configuração resetada com sucesso');
              
              Alert.alert(
                'Sucesso',
                'Configuração resetada com sucesso. O aplicativo será reiniciado.',
                [
                  {
                    text: 'OK',
                    onPress: () => onSuccess?.(),
                  },
                ]
              );
            } catch (error) {
              console.error('[ConfigManager] Erro ao resetar configuração:', error);
              Alert.alert(
                'Erro',
                'Não foi possível resetar a configuração. Tente novamente.'
              );
            }
          },
        },
      ]
    );
  }

  /**
   * Reseta a configuração sem confirmação
   */
  static async resetConfiguration(): Promise<void> {
    try {
      console.log('[ConfigManager] Resetando configuração (sem confirmação)...');
      await configService.resetConfiguration();
      console.log('[ConfigManager] Configuração resetada com sucesso');
    } catch (error) {
      console.error('[ConfigManager] Erro ao resetar configuração:', error);
      throw error;
    }
  }

  /**
   * Verifica o status da configuração
   */
  static async getConfigurationStatus(): Promise<{
    isConfigured: boolean;
    totemId: string | null;
    hotelId: string | null;
    hotelName: string | null;
    configuredAt: string | null;
  }> {
    try {
      const status = await configService.getConfigurationInfo();
      console.log('[ConfigManager] Status da configuração:', status);
      return status;
    } catch (error) {
      console.error('[ConfigManager] Erro ao obter status:', error);
      return {
        isConfigured: false,
        totemId: null,
        hotelId: null,
        hotelName: null,
        configuredAt: null,
      };
    }
  }

  /**
   * Valida se o totem está pronto para operar
   */
  static async validateTotemReadiness(): Promise<{
    isReady: boolean;
    issues: string[];
  }> {
    const issues: string[] = [];

    try {
      // Verifica se está configurado
      const isConfigured = await storageService.isTotemConfigured();
      if (!isConfigured) {
        issues.push('Totem não configurado');
      }

      // Verifica se tem API Key
      const apiKey = await configService.getApiKey();
      if (!apiKey) {
        issues.push('API Key não encontrada');
      }

      // Verifica se tem Hotel ID
      const hotelId = await configService.getHotelId();
      if (!hotelId) {
        issues.push('Hotel não selecionado');
      }

      // Verifica se tem Totem ID
      const totemId = await configService.getTotemId();
      if (!totemId) {
        issues.push('ID do totem não gerado');
      }

      const isReady = issues.length === 0;
      console.log('[ConfigManager] Validação de prontidão:', { isReady, issues });

      return { isReady, issues };
    } catch (error) {
      console.error('[ConfigManager] Erro ao validar prontidão:', error);
      return {
        isReady: false,
        issues: ['Erro ao validar configuração'],
      };
    }
  }

  /**
   * Exibe informações da configuração atual
   */
  static async showConfigurationInfo(): Promise<void> {
    try {
      const config = await configService.getConfiguration();
      
      if (!config) {
        Alert.alert(
          'Informações da Configuração',
          'Totem não configurado'
        );
        return;
      }

      const message = `
ID do Totem: ${config.totemId}
Hotel: ${config.hotelName}
Hotel ID: ${config.hotelId}
Configurado em: ${new Date(config.configuredAt).toLocaleString('pt-BR')}
Status: ${config.isConfigured ? 'Configurado' : 'Não configurado'}
      `.trim();

      Alert.alert('Informações da Configuração', message);
    } catch (error) {
      console.error('[ConfigManager] Erro ao exibir informações:', error);
      Alert.alert('Erro', 'Não foi possível obter informações da configuração');
    }
  }

  /**
   * Limpa completamente todos os dados (reset total)
   */
  static async clearAllDataWithConfirmation(
    onSuccess?: () => void,
    onCancel?: () => void
  ): Promise<void> {
    Alert.alert(
      'Limpar Todos os Dados',
      'ATENÇÃO: Esta ação irá remover TODOS os dados do totem, incluindo o ID único. Use apenas para testes ou em caso de problemas graves.',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
          onPress: () => {
            console.log('[ConfigManager] Limpeza de dados cancelada');
            onCancel?.();
          },
        },
        {
          text: 'Limpar Tudo',
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('[ConfigManager] Limpando todos os dados...');
              await storageService.clearAllData();
              console.log('[ConfigManager] Todos os dados removidos');
              
              Alert.alert(
                'Sucesso',
                'Todos os dados foram removidos. O aplicativo será reiniciado.',
                [
                  {
                    text: 'OK',
                    onPress: () => onSuccess?.(),
                  },
                ]
              );
            } catch (error) {
              console.error('[ConfigManager] Erro ao limpar dados:', error);
              Alert.alert(
                'Erro',
                'Não foi possível limpar os dados. Tente novamente.'
              );
            }
          },
        },
      ]
    );
  }
}

export default ConfigManager;

