"use client";
import { useAuth } from '@/store/auth';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import ConnectionStatus from './ConnectionStatus';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { user, isAuthenticated, logout, init } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const headerRef = useRef<{ toggle: () => void }>(null);

  // Inicializar atalhos de teclado
  const { setThemeRef } = useKeyboardShortcuts();

  useEffect(() => {
    // Inicializar autenticação
    init();
  }, [init]);

  useEffect(() => {
    // Conectar refs para atalhos
    setThemeRef(headerRef.current);
  }, [setThemeRef]);

  useEffect(() => {
    // Verificar autenticação - permitir acesso à homepage sem login
    if (!isAuthenticated && pathname !== '/login' && pathname !== '/') {
      router.push('/login');
      return;
    }

    // Se autenticado e na página de login, redirecionar para dashboard
    if (isAuthenticated && pathname === '/login') {
      router.push('/dashboard');
      return;
    }
  }, [isAuthenticated, pathname, router]);

  // Se não estiver autenticado e não estiver na página de login ou homepage, mostrar loading
  if (!isAuthenticated && pathname !== '/login' && pathname !== '/') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Se estiver na página de login ou homepage, não mostrar o layout completo
  if (pathname === '/login' || pathname === '/') {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="flex h-screen">
        {/* Sidebar */}
        <Sidebar />

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <Header ref={headerRef} user={user} onLogout={logout} />

          {/* Main Content Area */}
          <main className="flex-1 overflow-y-auto">
            <div className="container mx-auto px-6 py-8">
              {/* Status de Conectividade */}
              <div className="mb-4 flex justify-end">
                <ConnectionStatus />
              </div>
              
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
} 