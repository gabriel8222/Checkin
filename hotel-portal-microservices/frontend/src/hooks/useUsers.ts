import { useState, useEffect } from 'react';
import { hotelManagementService } from '@/services';
import { useToast } from '@/store/notifications';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  document?: string;
  role: 'admin' | 'manager' | 'receptionist' | 'housekeeping' | 'maintenance';
  isActive: boolean;
  hotelId?: string;
  hotel?: {
    id: string;
    name: string;
  };
  permissions: string[];
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Hotel {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  email: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserFilters {
  hotelId?: string;
  role?: string;
  isActive?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

export const useUsers = (filters?: UserFilters) => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const toast = useToast();
  
  // Pegar hotelId do usuário logado (se disponível)
  const getHotelId = () => {
    try {
      const userStr = localStorage.getItem('hotel-portal-user');
      const user = userStr ? JSON.parse(userStr) : null;
      return user?.hotelId || user?.hotel?.id || 'default-hotel-id';
    } catch {
      return 'default-hotel-id';
    }
  };

  const fetchUsers = async (newFilters?: UserFilters) => {
    try {
      setLoading(true);
      setError(null);
      
      const params = {
        page: currentPage,
        limit: 10,
        ...filters,
        ...newFilters,
      };
      
      const hotelId = getHotelId();
      console.log(`📤 Buscando usuários para hotel: ${hotelId}`);
      
      const response = await hotelManagementService.getHotelUsers(hotelId, params);
      console.log('📊 Resposta do backend:', response);
      
      // Backend retorna { users: [...], total: 5 }
      const userData = response?.users || response?.data?.users || response?.data || [];
      const totalCount = response?.total || response?.data?.total || userData.length || 0;
      
      console.log(`📋 Processando ${userData.length} usuários, total: ${totalCount}`);
      setUsers(userData);
      setTotal(totalCount);
      
      if (newFilters?.page) {
        setCurrentPage(newFilters.page);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao carregar usuários');
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  const createUser = async (userData: Partial<User>) => {
    try {
      setLoading(true);
      setError(null);
      
      const hotelId = getHotelId();
      console.log(`📤 Criando usuário para hotel: ${hotelId}`);
      
      const response = await hotelManagementService.createHotelUser(hotelId, {
        ...userData,
        sendInvitationEmail: true, // Sempre enviar email de convite
      });
      
      await fetchUsers(); // Refresh list
      
      // Mostrar mensagem de sucesso
      toast.success(
        'Usuário criado com sucesso!',
        `Um email de convite foi enviado para ${userData.email}`
      );
      
      return response.data;
    } catch (err: any) {
      console.error('Error creating user:', err);
      
      // Tratamento de erros específicos
      const errorMessage = err.response?.data?.message || err.message || 'Erro ao criar usuário';
      const errorStatus = err.response?.status;
      
      let title = 'Erro ao criar usuário';
      let message = errorMessage;
      
      // Detectar erro 409 (Conflict - usuário já existe)
      if (errorStatus === 409 || errorMessage.includes('já existe')) {
        title = '⚠️ Email já cadastrado';
        message = `O email ${userData.email} já está sendo usado. Por favor, use um email diferente.`;
      }
      // Detectar erro de email duplicado
      else if (errorMessage.includes('Unique constraint') || errorMessage.includes('email')) {
        title = '⚠️ Email já cadastrado';
        message = `O email ${userData.email} já está sendo usado por outro usuário. Por favor, use um email diferente.`;
      } 
      // Erro de validação
      else if (errorStatus === 400) {
        title = '⚠️ Dados inválidos';
        message = 'Verifique os dados informados e tente novamente.';
      }
      // Erro de autorização
      else if (errorStatus === 401 || errorStatus === 403) {
        title = '🔒 Sem permissão';
        message = 'Você não tem permissão para criar usuários.';
      }
      // Erro de servidor
      else if (errorStatus >= 500) {
        title = '❌ Erro no servidor';
        message = 'Ocorreu um erro no servidor. Tente novamente em alguns instantes.';
      }
      
      setError(message);
      toast.error(title, message);
      
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateUser = async (id: string, userData: Partial<User>) => {
    try {
      setLoading(true);
      setError(null);
      
      const hotelId = getHotelId();
      const response = await hotelManagementService.updateHotelUser(hotelId, id, userData);
      await fetchUsers(); // Refresh list
      
      toast.success('Usuário atualizado!', 'As informações do usuário foram atualizadas com sucesso.');
      
      return response.data;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Erro ao atualizar usuário';
      setError(errorMessage);
      toast.error('Erro ao atualizar', errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const hotelId = getHotelId();
      await hotelManagementService.deleteHotelUser(hotelId, id);
      await fetchUsers(); // Refresh list
      
      toast.success('Usuário excluído!', 'O usuário foi removido do sistema.');
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Erro ao excluir usuário';
      setError(errorMessage);
      toast.error('Erro ao excluir', errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const toggleUserStatus = async (id: string, isActive: boolean) => {
    try {
      setLoading(true);
      setError(null);
      
      const hotelId = getHotelId();
      const response = await hotelManagementService.updateHotelUser(hotelId, id, { isActive });
      await fetchUsers(); // Refresh list
      
      toast.success(
        isActive ? 'Usuário ativado!' : 'Usuário desativado!',
        isActive ? 'O usuário foi ativado e pode acessar o sistema.' : 'O usuário foi desativado e não pode mais acessar o sistema.'
      );
      
      return response.data;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Erro ao alterar status do usuário';
      setError(errorMessage);
      toast.error('Erro ao alterar status', errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const resendInvitation = async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const hotelId = getHotelId();
      const response = await hotelManagementService.resendInvitationEmail(hotelId, id);
      
      toast.success('Convite reenviado!', 'Um novo email de convite foi enviado ao usuário.');
      
      return response.data;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Erro ao reenviar convite';
      setError(errorMessage);
      toast.error('Erro ao reenviar convite', errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [currentPage]);

  return {
    users,
    loading,
    error,
    total,
    currentPage,
    setCurrentPage,
    fetchUsers,
    createUser,
    updateUser,
    deleteUser,
    toggleUserStatus,
    resendInvitation,
  };
};

export const useUser = (id: string) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUser = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      setError(null);
      const hotelId = getHotelId();
      const response = await hotelManagementService.getHotelUsers(hotelId, { id });
      setUser(response.data.data?.[0] || response.data?.[0] || null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao carregar usuário');
      console.error('Error fetching user:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [id]);

  return {
    user,
    loading,
    error,
    refetch: fetchUser,
  };
};

export const useHotels = () => {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchHotels = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await hotelManagementService.getHotels();
      setHotels(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao carregar hotéis');
      console.error('Error fetching hotels:', err);
    } finally {
      setLoading(false);
    }
  };

  const createHotel = async (hotelData: Partial<Hotel>) => {
    try {
      setLoading(true);
      const response = await hotelManagementService.createHotel(hotelData);
      await fetchHotels(); // Refresh list
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao criar hotel');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateHotel = async (id: string, hotelData: Partial<Hotel>) => {
    try {
      setLoading(true);
      const response = await hotelManagementService.updateHotel(id, hotelData);
      await fetchHotels(); // Refresh list
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao atualizar hotel');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteHotel = async (id: string) => {
    try {
      setLoading(true);
      await hotelManagementService.deleteHotel(id);
      await fetchHotels(); // Refresh list
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao excluir hotel');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHotels();
  }, []);

  return {
    hotels,
    loading,
    error,
    fetchHotels,
    createHotel,
    updateHotel,
    deleteHotel,
  };
};
