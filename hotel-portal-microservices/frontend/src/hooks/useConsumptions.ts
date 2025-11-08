import { useState, useEffect } from 'react';
import { consumptionService } from '@/services';

export interface ConsumptionCategory {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ConsumptionItem {
  id: string;
  categoryId: string;
  name: string;
  description?: string;
  price: number;
  isActive: boolean;
  category?: ConsumptionCategory;
  createdAt: string;
  updatedAt: string;
}

export interface Consumption {
  id: string;
  guestId: string;
  itemId: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  description?: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: string;
  updatedAt: string;
  item?: ConsumptionItem;
  guest?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface ConsumptionFilters {
  guestId?: string;
  categoryId?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}

export const useConsumptions = (filters?: ConsumptionFilters) => {
  const [consumptions, setConsumptions] = useState<Consumption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchConsumptions = async (newFilters?: ConsumptionFilters) => {
    try {
      setLoading(true);
      setError(null);
      
      const params = {
        page: currentPage,
        limit: 10,
        ...filters,
        ...newFilters,
      };
      
      const response = await consumptionService.getConsumptions(params);
      setConsumptions(response.data || []);
      setTotal(response.meta?.total || 0);
      
      if (newFilters?.page) {
        setCurrentPage(newFilters.page);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao carregar consumos');
      console.error('Error fetching consumptions:', err);
    } finally {
      setLoading(false);
    }
  };

  const createConsumption = async (consumptionData: Partial<Consumption>) => {
    try {
      setLoading(true);
      const response = await consumptionService.createConsumption(consumptionData);
      await fetchConsumptions(); // Refresh list
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao criar consumo');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateConsumption = async (id: string, consumptionData: Partial<Consumption>) => {
    try {
      setLoading(true);
      const response = await consumptionService.updateConsumption(id, consumptionData);
      await fetchConsumptions(); // Refresh list
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao atualizar consumo');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteConsumption = async (id: string) => {
    try {
      setLoading(true);
      await consumptionService.deleteConsumption(id);
      await fetchConsumptions(); // Refresh list
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao excluir consumo');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConsumptions();
  }, [currentPage]);

  return {
    consumptions,
    loading,
    error,
    total,
    currentPage,
    setCurrentPage,
    fetchConsumptions,
    createConsumption,
    updateConsumption,
    deleteConsumption,
  };
};

export const useConsumptionCategories = () => {
  const [categories, setCategories] = useState<ConsumptionCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await consumptionService.getConsumptionCategories();
      setCategories(response.data || response);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao carregar categorias');
      console.error('Error fetching categories:', err);
    } finally {
      setLoading(false);
    }
  };

  const createCategory = async (categoryData: Partial<ConsumptionCategory>) => {
    try {
      setLoading(true);
      const response = await consumptionService.createConsumptionCategory(categoryData);
      await fetchCategories(); // Refresh list
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao criar categoria');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateCategory = async (id: string, categoryData: Partial<ConsumptionCategory>) => {
    try {
      setLoading(true);
      const response = await consumptionService.updateConsumptionCategory(id, categoryData);
      await fetchCategories(); // Refresh list
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao atualizar categoria');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      setLoading(true);
      await consumptionService.deleteConsumptionCategory(id);
      await fetchCategories(); // Refresh list
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao excluir categoria');
      throw err;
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
    createCategory,
    updateCategory,
    deleteCategory,
  };
};
