import api from './api';

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  categoryId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  category?: {
    id: string;
    name: string;
    description?: string;
  };
}

export interface MenuItemFilters {
  search?: string;
  categoryId?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

class MenuItemsService {
  async getItems(filters: MenuItemFilters = {}): Promise<any> {
    try {
      const params = new URLSearchParams();
      
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());
      if (filters.search) params.append('search', filters.search);
      if (filters.categoryId) params.append('categoryId', filters.categoryId);
      if (filters.isActive !== undefined) params.append('isActive', filters.isActive.toString());

      console.log('🔍 Fazendo requisição para:', `/items?${params.toString()}`);
      const response = await api.get(`/items?${params.toString()}`);
      console.log('✅ Resposta recebida:', response.status);
      return response.data;
    } catch (error: any) {
      console.error('❌ Erro ao obter itens do menu:', {
        message: error?.message || 'Erro desconhecido',
        code: error?.code || 'UNKNOWN',
        status: error?.response?.status || 'N/A',
        data: error?.response?.data || 'N/A'
      });
      
      // Retornar dados mock em caso de erro
      return this.getMockItemsData();
    }
  }

  async getItemDetails(itemId: string): Promise<any> {
    try {
      const response = await api.get(`/items/${itemId}`);
      return response.data;
    } catch (error) {
      console.error('Erro ao obter detalhes do item:', error);
      throw error;
    }
  }

  async createItem(itemData: any): Promise<any> {
    try {
      const response = await api.post('/items', itemData);
      return response.data;
    } catch (error) {
      console.error('Erro ao criar item:', error);
      throw error;
    }
  }

  async updateItem(itemId: string, itemData: any): Promise<any> {
    try {
      const response = await api.patch(`/items/${itemId}`, itemData);
      return response.data;
    } catch (error) {
      console.error('Erro ao atualizar item:', error);
      throw error;
    }
  }

  async deleteItem(itemId: string): Promise<void> {
    try {
      await api.delete(`/items/${itemId}`);
    } catch (error) {
      console.error('Erro ao deletar item:', error);
      throw error;
    }
  }

  // Métodos para categorias
  async getCategories(): Promise<any> {
    try {
      const response = await api.get('/categories');
      return response.data;
    } catch (error) {
      console.error('Erro ao obter categorias:', error);
      throw error;
    }
  }

  // Dados mock para fallback
  private getMockItemsData(): any {
    return {
      data: [
        {
          id: '1',
          name: 'Coca-Cola 350ml',
          description: 'Refrigerante gelado',
          price: 4.50,
          categoryId: 'cat-1',
          isActive: true,
          createdAt: '2025-01-15T10:00:00Z',
          category: {
            id: 'cat-1',
            name: 'Bebidas',
            description: 'Bebidas geladas e quentes'
          }
        },
        {
          id: '2',
          name: 'Hambúrguer Artesanal',
          description: 'Hambúrguer com carne artesanal, queijo, alface e tomate',
          price: 25.00,
          categoryId: 'cat-2',
          isActive: true,
          createdAt: '2025-01-15T10:00:00Z',
          category: {
            id: 'cat-2',
            name: 'Alimentação',
            description: 'Pratos e lanches'
          }
        },
        {
          id: '3',
          name: 'Lavagem de Camisa',
          description: 'Lavagem e passagem de camisa',
          price: 15.00,
          categoryId: 'cat-3',
          isActive: true,
          createdAt: '2025-01-15T10:00:00Z',
          category: {
            id: 'cat-3',
            name: 'Lavanderia',
            description: 'Serviços de lavanderia'
          }
        },
        {
          id: '4',
          name: 'Café Expresso',
          description: 'Café expresso tradicional',
          price: 3.50,
          categoryId: 'cat-1',
          isActive: true,
          createdAt: '2025-01-15T10:00:00Z',
          category: {
            id: 'cat-1',
            name: 'Bebidas',
            description: 'Bebidas geladas e quentes'
          }
        },
        {
          id: '5',
          name: 'Pizza Margherita',
          description: 'Pizza com molho de tomate, mussarela e manjericão',
          price: 35.00,
          categoryId: 'cat-2',
          isActive: false,
          createdAt: '2025-01-15T10:00:00Z',
          category: {
            id: 'cat-2',
            name: 'Alimentação',
            description: 'Pratos e lanches'
          }
        }
      ],
      meta: {
        total: 5,
        page: 1,
        limit: 10,
        totalPages: 1,
      },
    };
  }
}

export const menuItemsService = new MenuItemsService();
export default menuItemsService;


