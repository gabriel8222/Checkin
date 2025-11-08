"use client";
import { useState, useImperativeHandle, forwardRef, useRef, useEffect } from 'react';
import { useTheme } from '@/hooks/useTheme';
import { useNotifications } from '@/hooks/useNotifications';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import NotificationCenter from '@/components/notifications/NotificationCenter';
import GlobalSearch from '@/components/search/GlobalSearch';
import UserSettings from '@/components/settings/UserSettings';
import Logo from './Logo';

interface User {
  id: string;
  email: string;
  nome?: string;
  hotel?: {
    nomeHotel: string;
  };
}

interface HeaderProps {
  user: User | null;
  onLogout: () => void;
}

const Header = forwardRef<{ toggle: () => void }, HeaderProps>(({ user, onLogout }, ref) => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { unreadCount } = useNotifications();
  const searchRef = useRef<{ focus: () => void }>(null);
  const { setSearchRef } = useKeyboardShortcuts();

  // Expor métodos para atalhos de teclado
  useImperativeHandle(ref, () => ({
    toggle: toggleTheme
  }));

  // Conectar refs para atalhos
  useEffect(() => {
    setSearchRef(searchRef.current);
  }, [setSearchRef]);



  return (
    <>
      <header className="bg-card border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Hotel Info com Logo */}
          <div className="flex items-center space-x-4">
            <Logo size={40} variant="sidebar" />
            <div>
              <h1 className="text-lg font-semibold text-foreground">
                {user?.hotel?.nomeHotel || 'CheckIn Express'}
              </h1>
              <p className="text-sm text-muted-foreground">
                Portal Administrativo
              </p>
            </div>
          </div>

          {/* Center - Global Search */}
          <div className="flex-1 max-w-md mx-8">
            <GlobalSearch 
              ref={searchRef}
            />
          </div>

          {/* Right Side */}
          <div className="flex items-center space-x-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg transition-colors"
              title="Alternar tema (Ctrl+T)"
            >
              {theme === 'dark' ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>

            {/* Settings */}
            <button
              onClick={() => setShowSettings(true)}
              className="p-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg transition-colors"
              title="Configurações"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>

            {/* Notifications */}
            <button
              className="relative p-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg transition-colors"
              onClick={() => setShowNotifications(!showNotifications)}
              title="Notificações (Ctrl+N)"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM4.19 4.19A4 4 0 004 6v6a4 4 0 004 4h6a4 4 0 004-4V6a4 4 0 00-4-4H8a4 4 0 00-2.81 1.19z" />
              </svg>
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-3 w-3 bg-destructive rounded-full text-xs text-destructive-foreground flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center space-x-3 p-2 hover:bg-accent rounded-lg transition-colors"
              >
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-sm font-bold">
                  {user?.nome?.charAt(0) || user?.email?.charAt(0) || 'U'}
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-foreground">
                    {user?.nome || user?.email || 'Usuário'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {user?.hotel?.nomeHotel || 'Hotel'}
                  </p>
                </div>
              </button>

              {/* Dropdown Menu */}
              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-card rounded-lg shadow-lg border border-border py-2 z-50">
                  <button 
                    className="w-full flex items-center px-4 py-2 text-sm text-muted-foreground hover:bg-accent transition-colors"
                    onClick={() => {
                      setShowSettings(true);
                      setShowUserMenu(false);
                    }}
                  >
                    <span className="mr-3">⚙️</span>
                    Configurações
                  </button>
                  <hr className="my-1 border-border" />
                  <button
                    onClick={onLogout}
                    className="w-full flex items-center px-4 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                  >
                    <span className="mr-3">🚪</span>
                    Sair
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Click outside to close menu */}
        {showUserMenu && (
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowUserMenu(false)}
          />
        )}
      </header>

      {/* Notification Center */}
      <NotificationCenter
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
      />

      {/* User Settings */}
      <UserSettings
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />
    </>
  );
});

Header.displayName = 'Header';

export default Header; 