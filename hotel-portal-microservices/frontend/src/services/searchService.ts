import api from './api';

export interface SearchResult {
  id: string;
  title: string;
  description: string;
  type: 'booking' | 'guest' | 'room' | 'report' | 'user';
  url: string;
  icon: string;
  metadata?: Record<string, any>;
}

export interface GlobalSearchResponse {
  bookings: SearchResult[];
  guests: SearchResult[];
  rooms: SearchResult[];
}

class SearchService {
  async globalSearch(query: string, limit: number = 5): Promise<SearchResult[]> {
    try {
      if (!query || query.trim().length < 2) {
        return [];
      }

      console.log('🔍 Fazendo busca global para:', query);
      
      const response = await api.get<GlobalSearchResponse>('/hotels/global-search', {
        params: {
          q: query.trim(),
          limit,
        },
      });

      console.log('✅ Resultados da busca global:', response.data);

      // Combinar todos os resultados em uma única lista
      const allResults: SearchResult[] = [
        ...response.data.bookings,
        ...response.data.guests,
        ...response.data.rooms,
      ];

      // Ordenar por relevância (reservas primeiro, depois hóspedes, depois quartos)
      allResults.sort((a, b) => {
        const typeOrder = { booking: 0, guest: 1, room: 2 };
        const orderA = typeOrder[a.type as keyof typeof typeOrder] ?? 3;
        const orderB = typeOrder[b.type as keyof typeof typeOrder] ?? 3;
        return orderA - orderB;
      });

      return allResults;
    } catch (error: any) {
      console.error('❌ Erro na busca global:', {
        message: error?.message || 'Erro desconhecido',
        status: error?.response?.status || 'N/A',
        data: error?.response?.data || 'N/A',
      });

      // Retornar dados mock em caso de erro
      return this.getMockSearchResults(query);
    }
  }

  private getMockSearchResults(query: string): SearchResult[] {
    const mockResults: SearchResult[] = [
      {
        id: '1',
        title: 'João Silva',
        description: 'Hóspede - Check-in: 15/01/2025, Quarto 101',
        type: 'guest',
        url: '/guests/1',
        icon: '👤',
        metadata: { date: '15/01/2025', status: 'Ativo' },
      },
      {
        id: '2',
        title: 'Reserva #12345',
        description: 'Quarto 205 - 20/01/2025 a 25/01/2025',
        type: 'booking',
        url: '/bookings/12345',
        icon: '🏨',
        metadata: { date: '20/01/2025', status: 'Confirmada' },
      },
      {
        id: '3',
        title: 'Quarto 301',
        description: 'Suite Premium - Disponível',
        type: 'room',
        url: '/rooms/301',
        icon: '🛏️',
        metadata: { status: 'Disponível' },
      },
    ];

    // Filtrar por query
    return mockResults.filter(result => 
      result.title.toLowerCase().includes(query.toLowerCase()) ||
      result.description.toLowerCase().includes(query.toLowerCase())
    );
  }
}

export const searchService = new SearchService();
