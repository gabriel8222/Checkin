import axios from 'axios';

// FORÇAR porta 4006 (Hotel Management Service)
const SUPERADMIN_API_URL = process.env.NEXT_PUBLIC_SUPERADMIN_API_URL || 'http://localhost:4006/api/v1';

// Create axios instance for SuperAdmin API
const superadminApi = axios.create({
  baseURL: SUPERADMIN_API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
superadminApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('superadmin-token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
superadminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('superadmin-token');
      localStorage.removeItem('superadmin-user');
      if (typeof window !== 'undefined') {
        window.location.href = '/superadmin/login';
      }
    }
    return Promise.reject(error);
  }
);

// ================== AUTH ==================
export interface SuperAdminLoginDto {
  email?: string;
  username?: string;
  password: string;
}

export interface SuperAdminUser {
  id: string;
  email: string;
  username: string;
  name: string;
  role: string;
  isActive: boolean;
}

export const superadminAuth = {
  async login(credentials: SuperAdminLoginDto) {
    // O backend espera o campo 'email' mesmo que seja username
    const loginData = {
      email: credentials.email || credentials.username,
      password: credentials.password,
    };
    
    const response = await superadminApi.post('/auth/login', loginData);
    if (response.data.accessToken) {
      localStorage.setItem('superadmin-token', response.data.accessToken);
      localStorage.setItem('superadmin-user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  async getProfile(): Promise<SuperAdminUser> {
    const response = await superadminApi.get('/auth/profile');
    return response.data;
  },

  logout() {
    localStorage.removeItem('superadmin-token');
    localStorage.removeItem('superadmin-user');
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem('superadmin-token');
  },

  getCurrentUser(): SuperAdminUser | null {
    const userStr = localStorage.getItem('superadmin-user');
    return userStr ? JSON.parse(userStr) : null;
  },
};

// ================== HOTELS ==================
export interface Hotel {
  id: string;
  name: string;
  cnpj?: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode?: string;
  country: string;
  rooms: number;
  status: string;
  plan: string;
  apiKey: string;
  webhookUrl?: string;
  logoUrl?: string;
  primaryColor?: string;
  secondaryColor?: string;
  networkId?: string;
  network?: {
    id: string;
    name: string;
  };
  _count?: {
    users: number;
    guests: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreateHotelDto {
  name: string;
  cnpj?: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode?: string;
  country?: string;
  rooms: number;
  plan?: string;
  networkId?: string;
}

export const superadminHotels = {
  async list(params?: {
    page?: number;
    limit?: number;
    search?: string;
    networkId?: string;
    status?: string;
  }) {
    const response = await superadminApi.get('/hotels', { params });
    return response.data;
  },

  async getById(id: string): Promise<Hotel> {
    const response = await superadminApi.get(`/hotels/${id}`);
    return response.data;
  },

  async create(data: CreateHotelDto): Promise<Hotel> {
    const response = await superadminApi.post('/hotels', data);
    return response.data;
  },

  async update(id: string, data: Partial<CreateHotelDto>): Promise<Hotel> {
    const response = await superadminApi.patch(`/hotels/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await superadminApi.delete(`/hotels/${id}`);
  },

  async updateStatus(id: string, status: string): Promise<Hotel> {
    const response = await superadminApi.patch(`/hotels/${id}/status`, { status });
    return response.data;
  },

  async regenerateApiKey(id: string): Promise<{ apiKey: string }> {
    const response = await superadminApi.patch(`/hotels/${id}/regenerate-api-key`);
    return response.data;
  },

  async getStats() {
    const response = await superadminApi.get('/hotels/stats/overview');
    return response.data;
  },
};

// ================== DASHBOARD ==================
export const superadminDashboard = {
  async getData() {
    const response = await superadminApi.get('/dashboard');
    return response.data;
  },
};

// ================== METRICS ==================
export interface SystemMetrics {
  totalUsers: number;
  totalHotels: number;
  totalBookings: number;
  totalConsumptions: number;
  revenue: number;
  activeUsers: number;
  newUsers: number;
  date: string;
}

export const superadminMetrics = {
  async getSystemMetrics(startDate?: Date, endDate?: Date) {
    const params: any = {};
    if (startDate) params.startDate = startDate.toISOString();
    if (endDate) params.endDate = endDate.toISOString();
    
    const response = await superadminApi.get('/metrics', { params });
    return response.data;
  },

  async getSummary() {
    const response = await superadminApi.get('/metrics/summary');
    return response.data;
  },

  async getByPeriod(period: 'day' | 'week' | 'month' | 'year') {
    const response = await superadminApi.get(`/metrics/period/${period}`);
    return response.data;
  },

  async getDetailedUsage() {
    const response = await superadminApi.get('/metrics/usage/detailed');
    return response.data;
  },

  async getGrowth() {
    const response = await superadminApi.get('/metrics/growth');
    return response.data;
  },

  async getActivity() {
    const response = await superadminApi.get('/metrics/activity');
    return response.data;
  },
};

// ================== REPORTS ==================
export const superadminReports = {
  async getRevenue(params?: {
    startDate?: Date;
    endDate?: Date;
    hotelId?: string;
  }) {
    const queryParams: any = {};
    if (params?.startDate) queryParams.startDate = params.startDate.toISOString();
    if (params?.endDate) queryParams.endDate = params.endDate.toISOString();
    if (params?.hotelId) queryParams.hotelId = params.hotelId;
    
    const response = await superadminApi.get('/reports/revenue', { params: queryParams });
    return response.data;
  },

  async getUsageReport(params?: {
    startDate?: Date;
    endDate?: Date;
    hotelId?: string;
  }) {
    const queryParams: any = {};
    if (params?.startDate) queryParams.startDate = params.startDate.toISOString();
    if (params?.endDate) queryParams.endDate = params.endDate.toISOString();
    if (params?.hotelId) queryParams.hotelId = params.hotelId;
    
    const response = await superadminApi.get('/reports/usage', { params: queryParams });
    return response.data;
  },
};

export { superadminApi };

