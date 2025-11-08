import api from './api';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  expiresIn: number;
  user: {
    id: string;
    email: string;
    role: string;
    permissions: string[];
    hotel: {
      id: string;
      nomeHotel: string;
      cnpj: string;
    };
  };
  sessionInfo: {
    role: string;
    accessTokenTTL: string;
  };
}

export interface User {
  id: string;
  email: string;
  role: string;
  permissions: string[];
  hotel: {
    id: string;
    nomeHotel: string;
    cnpj: string;
  };
}

class AuthService {
  private tokenKey = 'hotel-portal-token';
  private userKey = 'hotel-portal-user';

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await api.post<AuthResponse>('/auth/login', credentials);
      
      // Salvar token e dados do usuário
      this.setToken(response.data.access_token);
      this.setUser(response.data.user);
      
      return response.data;
    } catch (error) {
      console.error('Erro no login:', error);
      throw error;
    }
  }

  async logout(): Promise<void> {
    try {
      // Chamar endpoint de logout se existir
      await api.post('/auth/logout');
    } catch (error) {
      console.warn('Erro no logout:', error);
    } finally {
      // Limpar dados locais
      this.clearAuth();
    }
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      const response = await api.get<User>('/auth/me');
      return response.data;
    } catch (error) {
      console.error('Erro ao obter usuário atual:', error);
      return null;
    }
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(this.tokenKey);
  }

  setToken(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(this.tokenKey, token);
  }

  getUser(): User | null {
    if (typeof window === 'undefined') return null;
    const userStr = localStorage.getItem(this.userKey);
    return userStr ? JSON.parse(userStr) : null;
  }

  setUser(user: User): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(this.userKey, JSON.stringify(user));
  }

  clearAuth(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
  }

  hasPermission(permission: string): boolean {
    const user = this.getUser();
    return user?.permissions.includes(permission) || false;
  }

  hasRole(role: string): boolean {
    const user = this.getUser();
    return user?.role === role;
  }
}

export const authService = new AuthService();
export default authService;
