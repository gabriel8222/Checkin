import { useState, useEffect } from 'react';
import { menuItemsService } from '@/services';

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

export const useMenuItems = (filters?: MenuItemFilters) => {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchItems = async (newFilters?: MenuItemFilters) => {
    try {
      setLoading(true);
      setError(null);
      
      const params = {
        page: currentPage,
        limit: 10,
        ...filters,
        ...newFilters,
      };
      
      const response = await menuItemsService.getItems(params);
      setItems(response.data || []);
      setTotal(response.meta?.total || 0);
      
      if (newFilters?.page) {
        setCurrentPage(newFilters.page);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao carregar itens do menu');
      console.error('Error fetching menu items:', err);
      
      // Usar dados mock em caso de erro
      const mockData = {
        data: [
          {
            id: '1',
            name: 'Coca-Cola 350ml',
            description: 'Refrigerante gelado',
            unitPrice: 4.50,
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
            unitPrice: 25.00,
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
            unitPrice: 15.00,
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
            unitPrice: 3.50,
            categoryId: 'cat-1',
            isActive: true,
            createdAt: '2025-01-15T10:00:00Z',
            category: {
              id: 'cat-1',
              name: 'Bebidas',
              description: 'Bebidas geladas e quentes'
            }
          }
        ],
        meta: {
          total: 4,
          page: 1,
          limit: 10,
          totalPages: 1,
        },
      };
      
      setItems(mockData.data || []);
      setTotal(mockData.meta?.total || 0);
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (itemData: Partial<MenuItem>) => {
    try {
      setLoading(true);
      const response = await menuItemsService.createItem(itemData);
      await fetchItems(); // Refresh list
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao criar item');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateItem = async (id: string, itemData: Partial<MenuItem>) => {
    try {
      setLoading(true);
      const response = await menuItemsService.updateItem(id, itemData);
      await fetchItems(); // Refresh list
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao atualizar item');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteItem = async (id: string) => {
    try {
      setLoading(true);
      await menuItemsService.deleteItem(id);
      await fetchItems(); // Refresh list
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao excluir item');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [currentPage]);

  return {
    items,
    loading,
    error,
    total,
    currentPage,
    setCurrentPage,
    fetchItems,
    createItem,
    updateItem,
    deleteItem,
  };
};

export const useConsumptionCategories = () => {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await menuItemsService.getCategories();
      setCategories(response.data || response);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao carregar categorias');
      console.error('Error fetching categories:', err);
      
      // Usar dados mock em caso de erro
      const mockCategories = [
        {
          id: 'cat-1',
          name: 'Bebidas',
          displayName: 'Bebidas',
          description: 'Bebidas geladas e quentes',
          isActive: true
        },
        {
          id: 'cat-2',
          name: 'Alimentação',
          displayName: 'Alimentação',
          description: 'Pratos e lanches',
          isActive: true
        },
        {
          id: 'cat-3',
          name: 'Lavanderia',
          displayName: 'Lavanderia',
          description: 'Serviços de lavanderia',
          isActive: true
        }
      ];
      
      setCategories(mockCategories);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  return {
    categories,
    loading,
    error,
    fetchCategories,
  };
};
