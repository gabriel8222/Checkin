// Serviço de configuração do totem
import { TotemConfig, HotelInfo } from '../types';
import storageService from './storage.service';

/**
 * Serviço de configuração do totem
 * Gerencia a configuração, validação e vínculo do totem com o hotel
 */
class ConfigService {
  /**
   * Configura o totem com um hotel específico
   */
  async configureTotem(hotelInfo: HotelInfo, apiKey: string): Promise<TotemConfig> {
    try {
      // Gera ou recupera o ID do totem
      const totemId = await storageService.getOrGenerateTotemId();

      // Valida os dados
      this.validateConfigurationData(hotelInfo, apiKey);

      // Cria a configuração
      const config: TotemConfig = {
        totemId,
        hotelId: hotelInfo.id,
        hotelName: hotelInfo.name,
        apiKey,
        configuredAt: new Date().toISOString(),
        isConfigured: true,
      };

      // Salva a configuração
      await storageService.saveTotemConfig(config);

      console.log('[ConfigService] Totem configurado com sucesso:', {
        totemId,
        hotelId: hotelInfo.id,
        hotelName: hotelInfo.name,
      });

      return config;
    } catch (error) {
      console.error('[ConfigService] Erro ao configurar totem:', error);
      throw new Error('Falha ao configurar totem');
    }
  }

  /**
   * Recupera a configuração atual do totem
   */
  async getConfiguration(): Promise<TotemConfig | null> {
    try {
      const config = await storageService.getTotemConfig();
      
      if (config) {
        console.log('[ConfigService] Configuração recuperada:', config);
      } else {
        console.log('[ConfigService] Totem não configurado');
      }

      return config;
    } catch (error) {
      console.error('[ConfigService] Erro ao recuperar configuração:', error);
      return null;
    }
  }

  /**
   * Verifica se o totem está configurado
   */
  async isConfigured(): Promise<boolean> {
    try {
      const config = await this.getConfiguration();
      const isConfigured = config !== null && config.isConfigured === true;
      console.log('[ConfigService] Status de configuração:', isConfigured);
      return isConfigured;
    } catch (error) {
      console.error('[ConfigService] Erro ao verificar configuração:', error);
      return false;
    }
  }

  /**
   * Valida a API Key com o backend
   */
  async validateApiKey(apiKey: string, hotelId: string): Promise<boolean> {
    try {
      // TODO: Implementar validação real com o backend quando API estiver disponível
      // Por enquanto, apenas valida formato básico
      
      if (!apiKey || apiKey.trim().length < 10) {
        console.error('[ConfigService] API Key inválida - muito curta');
        return false;
      }

      console.log('[ConfigService] API Key validada (mock):', {
        apiKey: `${apiKey.substring(0, 10)}...`,
        hotelId,
      });

      return true;
    } catch (error) {
      console.error('[ConfigService] Erro ao validar API Key:', error);
      return false;
    }
  }

  /**
   * Reseta a configuração do totem
   */
  async resetConfiguration(): Promise<void> {
    try {
      await storageService.clearTotemConfig();
      console.log('[ConfigService] Configuração resetada com sucesso');
    } catch (error) {
      console.error('[ConfigService] Erro ao resetar configuração:', error);
      throw new Error('Falha ao resetar configuração');
    }
  }

  /**
   * Atualiza a API Key do totem
   */
  async updateApiKey(newApiKey: string): Promise<void> {
    try {
      const config = await this.getConfiguration();
      
      if (!config) {
        throw new Error('Totem não configurado');
      }

      // Valida a nova API Key
      const isValid = await this.validateApiKey(newApiKey, config.hotelId);
      
      if (!isValid) {
        throw new Error('API Key inválida');
      }

      // Atualiza a configuração
      await storageService.updateTotemConfig({
        apiKey: newApiKey,
      });

      console.log('[ConfigService] API Key atualizada com sucesso');
    } catch (error) {
      console.error('[ConfigService] Erro ao atualizar API Key:', error);
      throw error;
    }
  }

  /**
   * Obtém o ID do totem
   */
  async getTotemId(): Promise<string> {
    try {
      const config = await this.getConfiguration();
      
      if (config) {
        return config.totemId;
      }

      // Se não houver configuração, gera/recupera o ID
      return await storageService.getOrGenerateTotemId();
    } catch (error) {
      console.error('[ConfigService] Erro ao obter ID do totem:', error);
      throw new Error('Falha ao obter ID do totem');
    }
  }

  /**
   * Obtém a API Key atual
   */
  async getApiKey(): Promise<string | null> {
    try {
      const config = await this.getConfiguration();
      return config?.apiKey || null;
    } catch (error) {
      console.error('[ConfigService] Erro ao obter API Key:', error);
      return null;
    }
  }

  /**
   * Obtém o ID do hotel
   */
  async getHotelId(): Promise<string | null> {
    try {
      const config = await this.getConfiguration();
      return config?.hotelId || null;
    } catch (error) {
      console.error('[ConfigService] Erro ao obter ID do hotel:', error);
      return null;
    }
  }

  /**
   * Obtém informações completas de configuração
   */
  async getConfigurationInfo(): Promise<{
    isConfigured: boolean;
    totemId: string | null;
    hotelId: string | null;
    hotelName: string | null;
    configuredAt: string | null;
  }> {
    try {
      const config = await this.getConfiguration();

      if (!config) {
        return {
          isConfigured: false,
          totemId: null,
          hotelId: null,
          hotelName: null,
          configuredAt: null,
        };
      }

      return {
        isConfigured: config.isConfigured,
        totemId: config.totemId,
        hotelId: config.hotelId,
        hotelName: config.hotelName,
        configuredAt: config.configuredAt,
      };
    } catch (error) {
      console.error('[ConfigService] Erro ao obter informações de configuração:', error);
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
   * Valida os dados de configuração
   */
  private validateConfigurationData(hotelInfo: HotelInfo, apiKey: string): void {
    if (!hotelInfo || !hotelInfo.id || !hotelInfo.name) {
      throw new Error('Informações do hotel inválidas');
    }

    if (!apiKey || apiKey.trim().length === 0) {
      throw new Error('API Key não fornecida');
    }

    if (apiKey.trim().length < 10) {
      throw new Error('API Key inválida - formato incorreto');
    }
  }

  /**
   * Reconecta o totem (recarrega configuração)
   */
  async reconnect(): Promise<TotemConfig> {
    try {
      const config = await this.getConfiguration();
      
      if (!config) {
        throw new Error('Totem não configurado');
      }

      console.log('[ConfigService] Reconexão realizada:', {
        totemId: config.totemId,
        hotelId: config.hotelId,
      });

      return config;
    } catch (error) {
      console.error('[ConfigService] Erro ao reconectar:', error);
      throw new Error('Falha ao reconectar totem');
    }
  }
}

// Exporta instância única (singleton)
export default new ConfigService();

