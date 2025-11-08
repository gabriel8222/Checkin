import api from './api';

export interface User {
  id: string;
  email: string;
  nome: string;
  dataNascimento: string;
  cpf: string;
  tipoHotel: string;
  role: string;
  permissions: string[];
  isActive: boolean;
  emailVerificado: boolean;
  ultimoLogin?: string;
  criadoEm: string;
  atualizadoEm: string;
  isTwoFactorEnabled: boolean;
  hotel: {
    id: string;
    nomeHotel: string;
  };
}

export interface CreateUserRequest {
  email: string;
  password: string;
  nome: string;
  dataNascimento: string;
  cpf: string;
  tipoHotel: string;
  role: string;
  permissions: string[];
  isActive?: boolean;
  isTwoFactorEnabled?: boolean;
}

export interface UpdateUserRequest {
  email?: string;
  password?: string;
  nome?: string;
  dataNascimento?: string;
  cpf?: string;
  tipoHotel?: string;
  role?: string;
  permissions?: string[];
  isActive?: boolean;
  isTwoFactorEnabled?: boolean;
}

export interface UserFilters {
  search?: string;
  role?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export interface UsersResponse {
  users: User[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface UserStatistics {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  usersWithMFA: number;
  usersWithoutMFA: number;
  usersByRole: Array<{
    role: string;
    count: number;
  }>;
}

class UsersApiService {
  // Buscar todos os usuários
  async getUsers(filters: UserFilters = {}): Promise<UsersResponse> {
    try {
      console.log('🔍 Buscando usuários:', filters);
      const params = new URLSearchParams();
      
      if (filters.search) params.append('search', filters.search);
      if (filters.role) params.append('role', filters.role);
      if (filters.status) params.append('status', filters.status);
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());

      const response = await api.get(`/hotel-portal/users?${params}`);
      console.log('✅ Usuários encontrados:', response.status);
      return response.data;
    } catch (error: any) {
      console.error('❌ Erro ao buscar usuários:', error?.message);
      throw error;
    }
  }

  // Buscar estatísticas
  async getStatistics(): Promise<UserStatistics> {
    try {
      console.log('🔍 Buscando estatísticas de usuários');
      const response = await api.get('/hotel-portal/users/statistics');
      console.log('✅ Estatísticas obtidas:', response.status);
      return response.data;
    } catch (error: any) {
      console.error('❌ Erro ao buscar estatísticas:', error?.message);
      throw error;
    }
  }

  // Buscar usuário por ID
  async getUser(id: string): Promise<User> {
    try {
      console.log('🔍 Buscando usuário:', id);
      const response = await api.get(`/hotel-portal/users/${id}`);
      console.log('✅ Usuário encontrado:', response.status);
      return response.data;
    } catch (error: any) {
      console.error('❌ Erro ao buscar usuário:', error?.message);
      throw error;
    }
  }

  // Criar usuário
  async createUser(data: CreateUserRequest): Promise<User> {
    try {
      console.log('🔍 Criando usuário:', data);
      const response = await api.post('/hotel-portal/users', data);
      console.log('✅ Usuário criado:', response.status);
      return response.data;
    } catch (error: any) {
      console.error('❌ Erro ao criar usuário:', error?.message);
      throw error;
    }
  }

  // Atualizar usuário
  async updateUser(id: string, data: UpdateUserRequest): Promise<User> {
    try {
      console.log('🔍 Atualizando usuário:', { id, data });
      const response = await api.put(`/hotel-portal/users/${id}`, data);
      console.log('✅ Usuário atualizado:', response.status);
      return response.data;
    } catch (error: any) {
      console.error('❌ Erro ao atualizar usuário:', error?.message);
      throw error;
    }
  }

  // Deletar usuário
  async deleteUser(id: string): Promise<void> {
    try {
      console.log('🔍 Deletando usuário:', id);
      const response = await api.delete(`/hotel-portal/users/${id}`);
      console.log('✅ Usuário deletado:', response.status);
    } catch (error: any) {
      console.error('❌ Erro ao deletar usuário:', error?.message);
      throw error;
    }
  }

  // Alternar status do usuário
  async toggleUserStatus(id: string): Promise<User> {
    try {
      console.log('🔍 Alternando status do usuário:', id);
      const response = await api.put(`/hotel-portal/users/${id}/toggle-status`);
      console.log('✅ Status alternado:', response.status);
      return response.data;
    } catch (error: any) {
      console.error('❌ Erro ao alternar status:', error?.message);
      throw error;
    }
  }
}

export const usersApi = new UsersApiService();
