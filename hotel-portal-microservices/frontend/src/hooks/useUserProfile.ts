"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/store/auth';
import api from '@/services/api';

export interface UserProfile {
  id: string;
  email: string;
  nome: string;
  cpf?: string;
  telefone?: string;
  role: string;
  hotel: {
    id: string;
    name: string;
    nomeHotel: string;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export function useUserProfile() {
  const { user, token } = useAuth();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserProfile = async () => {
      // Se já temos o usuário do auth, usar como base
      if (user) {
        console.log('✅ Usando dados do usuário do auth store');
        setUserProfile({
          id: user.id || '',
          email: user.email || '',
          nome: user.nome || user.email || '',
          cpf: user.cpf,
          telefone: user.telefone,
          role: user.role || 'user',
          hotel: user.hotel ? {
            id: user.hotel.id || '',
            name: user.hotel.nomeHotel || '',
            nomeHotel: user.hotel.nomeHotel || '',
          } : null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
        setLoading(false);
        return;
      }

      // Se não temos o usuário no auth, tentar buscar do backend
      if (!token) {
        console.log('❌ Token não encontrado - usuário não autenticado');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        console.log('🔄 Buscando perfil do usuário do backend...');
        
        const response = await api.get<UserProfile>('/hotel-portal/profile');
        console.log('✅ Perfil do usuário obtido:', response.data);
        
        setUserProfile(response.data);
      } catch (err: any) {
        console.error('❌ Erro ao buscar perfil do usuário:', err);
        setError(err.message || 'Erro ao buscar perfil do usuário');
        
        // Se falhar, tentar usar dados do localStorage como fallback
        if (typeof window !== 'undefined') {
          const authStorage = localStorage.getItem('auth-storage');
          if (authStorage) {
            try {
              const authData = JSON.parse(authStorage);
              const storedUser = authData?.state?.user;
              
              if (storedUser) {
                console.log('✅ Usando dados do usuário do localStorage como fallback');
                setUserProfile({
                  id: storedUser.id || '',
                  email: storedUser.email || '',
                  nome: storedUser.nome || storedUser.email || '',
                  cpf: storedUser.cpf,
                  telefone: storedUser.telefone,
                  role: storedUser.role || 'user',
                  hotel: storedUser.hotel ? {
                    id: storedUser.hotel.id || '',
                    name: storedUser.hotel.nomeHotel || '',
                    nomeHotel: storedUser.hotel.nomeHotel || '',
                  } : null,
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                });
              }
            } catch (parseError) {
              console.error('❌ Erro ao parsear dados do localStorage:', parseError);
            }
          }
        }
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [user, token]);

  const refetch = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.get<UserProfile>('/hotel-portal/profile');
      setUserProfile(response.data);
    } catch (err: any) {
      setError(err.message || 'Erro ao buscar perfil do usuário');
    } finally {
      setLoading(false);
    }
  };

  return {
    userProfile,
    loading,
    error,
    refetch,
  };
}


