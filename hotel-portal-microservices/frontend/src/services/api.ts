import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1',
  timeout: 15000, // Aumentado para 15 segundos
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para injetar token JWT do portal
api.interceptors.request.use((config) => {
  console.log('🚀 Requisição sendo feita para:', config.url);
  console.log('🔧 Método:', config.method?.toUpperCase());
  console.log('🌐 Base URL:', config.baseURL);
  
  if (typeof window !== 'undefined') {
    try {
      // Tentar obter o token do localStorage - verificar múltiplas chaves
      let token = localStorage.getItem('hotel-portal-token');
      
      // Se não encontrou, tentar outras chaves possíveis
      if (!token) {
        const authStorage = localStorage.getItem('auth-storage');
        if (authStorage) {
          try {
            const authData = JSON.parse(authStorage);
            token = authData?.state?.token || authData?.token;
          } catch (e) {
            console.log('❌ Erro ao parsear auth-storage:', e);
            token = null;
          }
        }
      }
      
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
        console.log('✅ Token adicionado ao header');
      } else {
        console.log('❌ Token não encontrado - requisição sem autenticação');
      }
    } catch (error) {
      console.warn('Erro ao obter token:', error);
    }
  }
  
  return config;
});

// Interceptor para tratar erros
api.interceptors.response.use(
  (response) => {
    console.log('✅ Resposta recebida com sucesso:', response.status);
    return response;
  },
  (error) => {
    console.error('❌ Erro na requisição API:', {
      message: error.message,
      code: error.code,
      status: error.response?.status,
      statusText: error.response?.statusText,
      url: error.config?.url,
      method: error.config?.method,
    });

    if (error.code === 'NETWORK_ERROR' || error.message?.includes('Network Error')) {
      console.error('🌐 Erro de rede - verifique se o backend está rodando em http://localhost:3000');
      console.error('🔧 Verifique se o servidor está ativo e acessível');
    }

    if (error.code === 'ECONNABORTED') {
      console.error('⏰ Timeout da requisição - servidor pode estar sobrecarregado');
    }

    if (error.response?.status === 401) {
      console.error('🔐 Erro de autenticação - token pode estar inválido');
      // Redirecionar para login se necessário
      if (typeof window !== 'undefined') {
        localStorage.removeItem('hotel-portal-token');
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export default api; 