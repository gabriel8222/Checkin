// Serviço para gerenciar informações de hotéis
import { HotelInfo } from '../types';
import axios from 'axios';
import Constants from 'expo-constants';

// URL do Session Service (backend do totem)
// Usa variável de ambiente ou fallback para IP local da máquina
// NOTA: No Expo Go, use o IP da máquina, não localhost
const SESSION_SERVICE_URL = 
  process.env.EXPO_PUBLIC_SESSION_SERVICE_URL || 
  Constants.expoConfig?.extra?.sessionServiceUrl || 
  'http://192.168.0.120:8000'; // Fallback: IP da máquina quando roda via rede local

/**
 * Serviço de hotéis
 * Gerencia a comunicação com o backend do totem para obter dados dos hotéis
 */
class HotelService {
  /**
   * Busca a lista de hotéis cadastrados via backend do totem
   */
  async getAvailableHotels(): Promise<HotelInfo[]> {
    try {
      console.log('[HotelService] Buscando hotéis do backend...');
      
      const response = await axios.get(`${SESSION_SERVICE_URL}/api/v1/totem/hotels`, {
        timeout: 10000,
      });

      console.log('[HotelService] Hotéis recebidos:', response.data);

      console.log('[HotelService] Resposta completa da API:', JSON.stringify(response.data, null, 2));

      // Verificar se a resposta tem o formato esperado
      if (!response.data) {
        throw new Error('Resposta vazia do servidor');
      }

      // A resposta pode vir em response.data.data ou response.data
      const hotelsData = response.data.data || response.data;
      
      if (!Array.isArray(hotelsData)) {
        console.error('[HotelService] Resposta não é um array:', hotelsData);
        throw new Error('Formato de resposta inválido do servidor');
      }

      // Transformar resposta da API para o formato esperado
      const hotels: HotelInfo[] = hotelsData.map((hotel: any) => ({
        id: hotel.id || hotel.hotelId,
        name: hotel.name,
        address: hotel.address || `${hotel.street || ''}, ${hotel.city || ''}, ${hotel.state || ''}`.trim(),
        phone: hotel.phone,
        email: hotel.email,
        logoUrl: hotel.logoUrl || hotel.logo || null,
      }));

      console.log('[HotelService] Hotéis transformados:', hotels);
      return hotels;
    } catch (error: any) {
      console.error('[HotelService] Erro completo ao buscar hotéis:', error);
      console.error('[HotelService] Detalhes do erro:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        url: error.config?.url,
      });
      
      // Mensagem de erro mais detalhada
      let errorMessage = 'Não foi possível conectar ao servidor. Verifique sua conexão.';
      
      if (error.response) {
        // Erro da API
        errorMessage = `Erro do servidor: ${error.response.status} - ${error.response.data?.message || error.message}`;
      } else if (error.request) {
        // Sem resposta do servidor
        errorMessage = `Não foi possível conectar ao servidor em ${SESSION_SERVICE_URL}. Verifique se o serviço está rodando.`;
      } else {
        // Erro ao configurar a requisição
        errorMessage = `Erro ao configurar requisição: ${error.message}`;
      }
      
      throw new Error(errorMessage);
    }
  }

  /**
   * Busca informações de um hotel específico por ID
   */
  async getHotelById(hotelId: string): Promise<HotelInfo | null> {
    try {
      console.log('[HotelService] Buscando hotel por ID:', hotelId);
      
      const response = await axios.get(`${SESSION_SERVICE_URL}/api/v1/totem/hotels/${hotelId}`, {
        timeout: 10000,
      });

      const hotel = response.data.data;
      
      return {
        id: hotel.id,
        name: hotel.name,
        address: hotel.address,
        phone: hotel.phone,
        email: hotel.email,
        logoUrl: hotel.logoUrl,
      };
    } catch (error) {
      console.error('[HotelService] Erro ao buscar hotel:', error);
      return null;
    }
  }

  /**
   * Valida uma API Key com o Portal Web
   */
  async validateApiKey(apiKey: string, hotelId: string): Promise<{
    valid: boolean;
    message?: string;
  }> {
    try {
      // TODO: Implementar validação real com o Portal Web
      // const response = await axios.post(`${PORTAL_API_URL}/validate-api-key`, {
      //   apiKey,
      //   hotelId,
      // });
      // return response.data;

      // MOCK VALIDATION - Remove quando a API estiver disponível
      console.log('[HotelService] Validando API Key mockada');
      
      // Simula validação básica
      if (!apiKey || apiKey.length < 10) {
        return {
          valid: false,
          message: 'API Key inválida - formato incorreto',
        };
      }

      return {
        valid: true,
        message: 'API Key válida (mock)',
      };
    } catch (error) {
      console.error('[HotelService] Erro ao validar API Key:', error);
      return {
        valid: false,
        message: 'Erro ao validar API Key',
      };
    }
  }

  /**
   * Busca a API Key de um hotel específico
   */
  async getHotelApiKey(hotelId: string): Promise<string | null> {
    try {
      console.log('[HotelService] Buscando API Key para hotel:', hotelId);
      
      // A API Key é gerada/obtida via backend
      const response = await axios.get(`${SESSION_SERVICE_URL}/api/v1/totem/hotels/${hotelId}/api-key`, {
        timeout: 10000,
      });

      return response.data.data.apiKey;
    } catch (error) {
      console.error('[HotelService] Erro ao buscar API Key do hotel:', error);
      return null;
    }
  }


  /**
   * Atualiza a URL da API do Portal Web
   */
  setPortalApiUrl(url: string): void {
    console.log('[HotelService] URL da API do Portal Web atualizada:', url);
    // TODO: Implementar quando necessário
  }
}

// Exporta instância única (singleton)
export default new HotelService();

