"use client";

import { useEffect } from 'react';
import { useAuth } from '@/store/auth';

export default function AuthInitializer() {
  const { init } = useAuth();

  useEffect(() => {
    console.log('🔧 AuthInitializer: Inicializando autenticação...');
    // Inicializar autenticação quando o componente monta
    init();
  }, [init]);

  return null;
}
