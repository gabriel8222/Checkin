import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '@/services/api';

interface User {
  id: string
  email: string
  nome?: string
  hotel?: {
    id: string
    nomeHotel: string
  }
  role?: string
  permissions?: string[]
  mfaEnabled?: boolean
  lastLogin?: string
}

interface AuthState {
  user: User | null
  token: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
  mfaRequired: boolean
  mfaToken: string | null
}

interface AuthActions {
  init: () => void
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  loginWithMFA: (code: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  refreshAuth: () => Promise<boolean>
  setUser: (user: User) => void
  setToken: (token: string) => void
  setMFARequired: (required: boolean, token?: string) => void
  clearMFA: () => void
  updateUser: (updates: Partial<User>) => void
}

export const useAuth = create<AuthState & AuthActions>()(
  persist(
    (set, get) => ({
      // Estado inicial
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      mfaRequired: false,
      mfaToken: null,

      // Inicializar token do localStorage se disponível
      init: () => {
        if (typeof window !== 'undefined') {
          const storedToken = localStorage.getItem('hotel-portal-token');
          if (storedToken) {
            console.log('🔍 Token encontrado no localStorage, restaurando autenticação...');
            set({ token: storedToken, isAuthenticated: true });
          }
        }
      },

      // Ações
      login: async (email: string, password: string) => {
        set({ isLoading: true })
        try {
          const response = await api.post('/auth/login', {
            email,
            password,
          })

          console.log('🔍 Resposta completa da API:', response.data);
          const { user, accessToken, refreshToken, mfaRequired, mfaToken } = response.data
          console.log('🔍 accessToken extraído:', accessToken);
          console.log('🔍 user extraído:', user);

          if (mfaRequired) {
            set({
              mfaRequired: true,
              mfaToken,
              isLoading: false,
            })
            return { success: true }
          }

          // Salvar token no localStorage
          if (typeof window !== 'undefined') {
            console.log('💾 Salvando token no localStorage:', accessToken);
            localStorage.setItem('hotel-portal-token', accessToken);
            console.log('✅ Token salvo com sucesso!');
            console.log('🔍 Verificando token salvo:', localStorage.getItem('hotel-portal-token'));
          }

          set({
            user,
            token: accessToken,
            refreshToken,
            isAuthenticated: true,
            mfaRequired: false,
            mfaToken: null,
            isLoading: false,
          })

          return { success: true }
        } catch (error: unknown) {
          set({ isLoading: false })
          const errorMessage = error instanceof Error ? error.message : 'Erro ao fazer login'
          return {
            success: false,
            error: errorMessage,
          }
        }
      },

      loginWithMFA: async (code: string) => {
        const { mfaToken } = get()
        if (!mfaToken) {
          return { success: false, error: 'Token MFA não encontrado' }
        }

        try {
          const response = await api.post('/auth/2fa/verify', {
            token: mfaToken,
            code,
          })

          const { user, accessToken, refreshToken } = response.data

          // Salvar token no localStorage
          if (typeof window !== 'undefined') {
            console.log('💾 Salvando token no localStorage:', accessToken);
            localStorage.setItem('hotel-portal-token', accessToken);
            console.log('✅ Token salvo com sucesso!');
            console.log('🔍 Verificando token salvo:', localStorage.getItem('hotel-portal-token'));
          }

          set({
            user,
            token: accessToken,
            refreshToken,
            isAuthenticated: true,
            mfaRequired: false,
            mfaToken: null,
            isLoading: false,
          })

          return { success: true }
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.message : 'Código MFA inválido'
          return {
            success: false,
            error: errorMessage,
          }
        }
      },

      logout: () => {
        // Remover token do localStorage
        if (typeof window !== 'undefined') {
          localStorage.removeItem('hotel-portal-token')
        }

        set({
          user: null,
          token: null,
          refreshToken: null,
          isAuthenticated: false,
          mfaRequired: false,
          mfaToken: null,
          isLoading: false,
        })
      },

      refreshAuth: async () => {
        const { refreshToken } = get()
        if (!refreshToken) return false

        try {
          const response = await api.post('/auth/refresh', {
            refreshToken,
          })

          const { user, accessToken, newRefreshToken } = response.data

          // Salvar token no localStorage
          if (typeof window !== 'undefined') {
            console.log('💾 Salvando token no localStorage:', accessToken);
            localStorage.setItem('hotel-portal-token', accessToken);
            console.log('✅ Token salvo com sucesso!');
            console.log('🔍 Verificando token salvo:', localStorage.getItem('hotel-portal-token'));
          }

          set({
            user,
            token: accessToken,
            refreshToken: newRefreshToken,
            isAuthenticated: true,
          })

          return true
        } catch {
          // Se o refresh falhar, fazer logout
          get().logout()
          return false
        }
      },

      setUser: (user: User) => {
        set({ user })
      },

      setToken: (token: string) => {
        set({ token, isAuthenticated: true })
      },

      setMFARequired: (required: boolean, token?: string) => {
        set({ mfaRequired: required, mfaToken: token || null })
      },

      clearMFA: () => {
        set({ mfaRequired: false, mfaToken: null })
      },

      updateUser: (updates: Partial<User>) => {
        const { user } = get()
        if (user) {
          set({ user: { ...user, ...updates } })
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
) 