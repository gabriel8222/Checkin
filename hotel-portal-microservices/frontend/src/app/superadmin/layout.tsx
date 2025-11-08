'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { superadminAuth } from '@/services/superadminApi';
import { 
  LayoutDashboard, 
  Hotel, 
  Users, 
  BarChart3, 
  DollarSign, 
  Settings,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { toast } from 'sonner';

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [user, setUser] = useState<any>(null);

  // SEMPRE chamar hooks antes de qualquer return condicional
  useEffect(() => {
    // Skip authentication check for login page
    if (pathname === '/superadmin/login') {
      return;
    }

    // Check authentication
    if (!superadminAuth.isAuthenticated()) {
      router.push('/superadmin/login');
      return;
    }

    // Load user data
    const currentUser = superadminAuth.getCurrentUser();
    setUser(currentUser);
  }, [router, pathname]);

  // Skip layout for login page (APÓS todos os hooks)
  if (pathname === '/superadmin/login') {
    return <>{children}</>;
  }

  const handleLogout = () => {
    superadminAuth.logout();
    toast.success('Logout realizado com sucesso!');
    router.push('/superadmin/login');
  };

  const menuItems = [
    {
      name: 'Dashboard',
      href: '/superadmin/dashboard',
      icon: LayoutDashboard,
    },
    {
      name: 'Hotéis',
      href: '/superadmin/hotels',
      icon: Hotel,
    },
    {
      name: 'Usuários',
      href: '/superadmin/users',
      icon: Users,
    },
    {
      name: 'Métricas',
      href: '/superadmin/metrics',
      icon: BarChart3,
    },
    {
      name: 'Receitas',
      href: '/superadmin/revenue',
      icon: DollarSign,
    },
    {
      name: 'Configurações',
      href: '/superadmin/settings',
      icon: Settings,
    },
  ];

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-gray-800 border-r border-gray-700 transform transition-transform duration-300 ease-in-out ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="h-16 flex items-center justify-between px-6 border-b border-gray-700">
            <div className="flex items-center">
              <img 
                src="/logo_app.png" 
                alt="CheckIn Express" 
                className="h-10 w-auto mr-3"
              />
              <span className="text-lg font-semibold">SuperAdmin</span>
            </div>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden text-gray-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all ${
                    isActive
                      ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`}
                >
                  <Icon className="h-5 w-5 mr-3" />
                  {item.name}
                </a>
              );
            })}
          </nav>

          {/* User Info & Logout */}
          <div className="border-t border-gray-700 p-4">
            <div className="flex items-center mb-3">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center text-white font-semibold">
                {user.name?.charAt(0) || 'S'}
              </div>
              <div className="ml-3 flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {user.name || 'SuperAdmin'}
                </p>
                <p className="text-xs text-gray-400 truncate">
                  {user.email}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-gray-300 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sair
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`transition-all duration-300 ${isSidebarOpen ? 'lg:ml-64' : 'ml-0'}`}>
        {/* Top Bar */}
        <header className="h-16 bg-gray-800 border-b border-gray-700 flex items-center justify-between px-6 sticky top-0 z-40">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="text-gray-400 hover:text-white lg:hidden"
          >
            <Menu className="h-6 w-6" />
          </button>
          
          <div className="hidden lg:block">
            <h1 className="text-lg font-semibold">
              {menuItems.find((item) => item.href === pathname)?.name || 'SuperAdmin'}
            </h1>
          </div>

          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-400">
              CheckIn Express System
            </span>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6">
          {children}
        </main>
      </div>

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  );
}

