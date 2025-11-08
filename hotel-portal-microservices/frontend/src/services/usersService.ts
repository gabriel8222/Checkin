import api from './api';

export interface PortalUser {
  id: string;
  email: string;
  role: 'admin' | 'manager' | 'receptionist';
  permissions: string[];
  isActive: boolean;
  ultimoLogin?: string;
  criadoEm: string;
  atualizadoEm: string;
}

export interface CreateUserData {
  email: string;
  password: string;
  role: 'admin' | 'manager' | 'receptionist';
  permissions: string[];
}

export interface UpdateUserData {
  email?: string;
  role?: 'admin' | 'manager' | 'receptionist';
  permissions?: string[];
  isActive?: boolean;
}

export interface UsersResponse {
  usuarios: PortalUser[];
  paginacao: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

class UsersService {
  async getUsers(page: number = 1, limit: number = 20): Promise<UsersResponse> {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });

      const response = await api.get<UsersResponse>(`/hotel-portal/users?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Erro ao obter usuários:', error);
      // Retornar dados mock em caso de erro
      return this.getMockUsersData();
    }
  }

  async getUserDetails(userId: string): Promise<PortalUser> {
    try {
      const response = await api.get<PortalUser>(`/hotel-portal/users/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Erro ao obter detalhes do usuário:', error);
      throw error;
    }
  }

  async createUser(userData: CreateUserData): Promise<PortalUser> {
    try {
      const response = await api.post<PortalUser>('/hotel-portal/users', userData);
      return response.data;
    } catch (error) {
      console.error('Erro ao criar usuário:', error);
      throw error;
    }
  }

  async updateUser(userId: string, userData: UpdateUserData): Promise<PortalUser> {
    try {
      const response = await api.put<PortalUser>(`/hotel-portal/users/${userId}`, userData);
      return response.data;
    } catch (error) {
      console.error('Erro ao atualizar usuário:', error);
      throw error;
    }
  }

  async deleteUser(userId: string): Promise<void> {
    try {
      await api.delete(`/hotel-portal/users/${userId}`);
    } catch (error) {
      console.error('Erro ao deletar usuário:', error);
      throw error;
    }
  }

  async activateUser(userId: string): Promise<PortalUser> {
    try {
      const response = await api.patch<PortalUser>(`/hotel-portal/users/${userId}/activate`);
      return response.data;
    } catch (error) {
      console.error('Erro ao ativar usuário:', error);
      throw error;
    }
  }

  async deactivateUser(userId: string): Promise<PortalUser> {
    try {
      const response = await api.patch<PortalUser>(`/hotel-portal/users/${userId}/deactivate`);
      return response.data;
    } catch (error) {
      console.error('Erro ao desativar usuário:', error);
      throw error;
    }
  }

  async getHotelUsers(hotelId: string, params: any = {}): Promise<UsersResponse> {
    try {
      // Verificar se o usuário está autenticado
      const token = localStorage.getItem('hotel-portal-token');
      if (!token) {
        console.log('⚠️ Usuário não autenticado - retornando dados mock para usuários');
        return this.getMockUsersData();
      }

      // Garantir que hotelId seja enviado (backend exige)
      const queryParams = {
        ...params,
        hotelId: hotelId || 'default-hotel-id', // Adicionar hotelId aos params
      };

      console.log('📤 Buscando usuários com params:', queryParams);
      const response = await api.get<UsersResponse>(`/hotel-portal/users`, { params: queryParams });
      console.log('✅ Usuários recebidos:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('Erro ao obter usuários do hotel:', error);
      
      // Se for erro 401 (não autenticado), redirecionar para login
      if (error?.response?.status === 401) {
        console.log('🔒 Usuário não autenticado - redirecionando para login');
        window.location.href = '/login';
        return this.getMockUsersData();
      }
      
      // Retornar dados mock em caso de erro
      return this.getMockUsersData();
    }
  }

  async createHotelUser(hotelId: string, userData: Partial<PortalUser>): Promise<any> {
    try {
      const response = await api.post(`/hotel-portal/users`, userData);
      return response.data;
    } catch (error) {
      console.error('Erro ao criar usuário do hotel:', error);
      throw error;
    }
  }

  async updateHotelUser(hotelId: string, userId: string, userData: Partial<PortalUser>): Promise<any> {
    try {
      const response = await api.put(`/hotel-portal/users/${userId}`, userData);
      return response.data;
    } catch (error) {
      console.error('Erro ao atualizar usuário do hotel:', error);
      throw error;
    }
  }

  async deleteHotelUser(hotelId: string, userId: string): Promise<any> {
    try {
      console.log(`🗑️ Deletando usuário ${userId} do hotel ${hotelId}`);
      const response = await api.delete(`/hotel-portal/users/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Erro ao deletar usuário do hotel:', error);
      throw error;
    }
  }

  async resendInvitationEmail(hotelId: string, userId: string): Promise<any> {
    try {
      const response = await api.post(`/hotel-portal/users/${userId}/resend-invitation`);
      return response.data;
    } catch (error) {
      console.error('Erro ao reenviar convite:', error);
      throw error;
    }
  }

  // Dados mock para fallback
  private getMockUsersData(): UsersResponse {
    return {
      usuarios: [
        {
          id: '1',
          email: 'joao.silva@hotel.com',
          role: 'admin',
          permissions: ['read', 'write', 'delete', 'admin'],
          isActive: true,
          ultimoLogin: '2025-01-15T14:30:00Z',
          criadoEm: '2024-01-01T00:00:00Z',
          atualizadoEm: '2025-01-15T14:30:00Z',
        },
        {
          id: '2',
          email: 'maria.santos@hotel.com',
          role: 'receptionist',
          permissions: ['read', 'write'],
          isActive: true,
          ultimoLogin: '2025-01-15T09:15:00Z',
          criadoEm: '2024-02-15T00:00:00Z',
          atualizadoEm: '2025-01-15T09:15:00Z',
        },
        {
          id: '3',
          email: 'pedro.costa@hotel.com',
          role: 'manager',
          permissions: ['read', 'write', 'admin'],
          isActive: true,
          ultimoLogin: '2025-01-14T16:45:00Z',
          criadoEm: '2024-03-01T00:00:00Z',
          atualizadoEm: '2025-01-14T16:45:00Z',
        },
        {
          id: '4',
          email: 'ana.oliveira@hotel.com',
          role: 'receptionist',
          permissions: ['read'],
          isActive: false,
          ultimoLogin: '2025-01-10T11:20:00Z',
          criadoEm: '2024-04-01T00:00:00Z',
          atualizadoEm: '2025-01-10T11:20:00Z',
        },
        {
          id: '5',
          email: 'carlos.ferreira@hotel.com',
          role: 'receptionist',
          permissions: ['read', 'write'],
          isActive: true,
          ultimoLogin: '2025-01-15T13:00:00Z',
          criadoEm: '2024-05-01T00:00:00Z',
          atualizadoEm: '2025-01-15T13:00:00Z',
        },
      ],
      paginacao: {
        page: 1,
        limit: 20,
        total: 5,
        totalPages: 1,
      },
    };
  }
}

export const usersService = new UsersService();
export default usersService;
