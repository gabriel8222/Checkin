// Serviço de armazenamento local para persistência de dados do totem
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TotemConfig } from '../types';

// Chaves de armazenamento
const STORAGE_KEYS = {
  TOTEM_CONFIG: '@totem:config',
  TOTEM_ID: '@totem:id',
} as const;

/**
 * Serviço de armazenamento local
 * Gerencia a persistência de dados no dispositivo
 */
class StorageService {
  /**
   * Salva a configuração do totem
   */
  async saveTotemConfig(config: TotemConfig): Promise<void> {
    try {
      const configJson = JSON.stringify(config);
      await AsyncStorage.setItem(STORAGE_KEYS.TOTEM_CONFIG, configJson);
      console.log('[StorageService] Configuração salva com sucesso:', config);
    } catch (error) {
      console.error('[StorageService] Erro ao salvar configuração:', error);
      throw new Error('Falha ao salvar configuração do totem');
    }
  }

  /**
   * Recupera a configuração do totem
   */
  async getTotemConfig(): Promise<TotemConfig | null> {
    try {
      const configJson = await AsyncStorage.getItem(STORAGE_KEYS.TOTEM_CONFIG);
      
      if (!configJson) {
        console.log('[StorageService] Nenhuma configuração encontrada');
        return null;
      }

      const config: TotemConfig = JSON.parse(configJson);
      console.log('[StorageService] Configuração recuperada:', config);
      return config;
    } catch (error) {
      console.error('[StorageService] Erro ao recuperar configuração:', error);
      return null;
    }
  }

  /**
   * Remove a configuração do totem (reset)
   */
  async clearTotemConfig(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.TOTEM_CONFIG);
      console.log('[StorageService] Configuração removida com sucesso');
    } catch (error) {
      console.error('[StorageService] Erro ao remover configuração:', error);
      throw new Error('Falha ao limpar configuração do totem');
    }
  }

  /**
   * Verifica se o totem já foi configurado
   */
  async isTotemConfigured(): Promise<boolean> {
    try {
      const config = await this.getTotemConfig();
      return config !== null && config.isConfigured === true;
    } catch (error) {
      console.error('[StorageService] Erro ao verificar configuração:', error);
      return false;
    }
  }

  /**
   * Gera ou recupera o ID único do totem
   */
  async getOrGenerateTotemId(): Promise<string> {
    try {
      // Tenta recuperar ID existente
      let totemId = await AsyncStorage.getItem(STORAGE_KEYS.TOTEM_ID);

      if (!totemId) {
        // Gera novo ID se não existir
        totemId = this.generateTotemId();
        await AsyncStorage.setItem(STORAGE_KEYS.TOTEM_ID, totemId);
        console.log('[StorageService] Novo ID do totem gerado:', totemId);
      } else {
        console.log('[StorageService] ID do totem recuperado:', totemId);
      }

      return totemId;
    } catch (error) {
      console.error('[StorageService] Erro ao obter/gerar ID do totem:', error);
      // Retorna ID temporário em caso de erro
      return this.generateTotemId();
    }
  }

  /**
   * Gera um ID único para o totem
   * Formato: TOTEM_YYYYMMDD_HHMMSS_RANDOM
   */
  private generateTotemId(): string {
    const now = new Date();
    const date = now.toISOString().replace(/[-:]/g, '').split('.')[0].replace('T', '_');
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `TOTEM_${date}_${random}`;
  }

  /**
   * Atualiza parcialmente a configuração do totem
   */
  async updateTotemConfig(updates: Partial<TotemConfig>): Promise<void> {
    try {
      const currentConfig = await this.getTotemConfig();
      
      if (!currentConfig) {
        throw new Error('Nenhuma configuração existente para atualizar');
      }

      const updatedConfig: TotemConfig = {
        ...currentConfig,
        ...updates,
      };

      await this.saveTotemConfig(updatedConfig);
      console.log('[StorageService] Configuração atualizada:', updatedConfig);
    } catch (error) {
      console.error('[StorageService] Erro ao atualizar configuração:', error);
      throw new Error('Falha ao atualizar configuração do totem');
    }
  }

  /**
   * Obtém informações sobre o armazenamento
   */
  async getStorageInfo(): Promise<{
    isConfigured: boolean;
    totemId: string | null;
    config: TotemConfig | null;
  }> {
    try {
      const [isConfigured, totemId, config] = await Promise.all([
        this.isTotemConfigured(),
        AsyncStorage.getItem(STORAGE_KEYS.TOTEM_ID),
        this.getTotemConfig(),
      ]);

      return {
        isConfigured,
        totemId,
        config,
      };
    } catch (error) {
      console.error('[StorageService] Erro ao obter informações de armazenamento:', error);
      return {
        isConfigured: false,
        totemId: null,
        config: null,
      };
    }
  }

  /**
   * Limpa todos os dados do totem (reset completo)
   */
  async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.TOTEM_CONFIG,
        STORAGE_KEYS.TOTEM_ID,
      ]);
      console.log('[StorageService] Todos os dados removidos com sucesso');
    } catch (error) {
      console.error('[StorageService] Erro ao limpar todos os dados:', error);
      throw new Error('Falha ao limpar dados do totem');
    }
  }
}

// Exporta instância única (singleton)
export default new StorageService();

