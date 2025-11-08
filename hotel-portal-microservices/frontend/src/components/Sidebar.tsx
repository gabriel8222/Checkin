"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from './Logo';

export default function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { label: 'Dashboard', href: '/dashboard', icon: '📊' },
    { label: 'Reservas', href: '/bookings', icon: '🏨' },
    { label: 'Quartos', href: '/rooms', icon: '🛏️' },
    { label: 'Consumos', href: '/consumption', icon: '🍽️' },
    { label: 'Menu/Cardápio', href: '/menu', icon: '📋' },
    { label: 'Financeiro', href: '/financial', icon: '💰' },
    { label: 'Usuários', href: '/users', icon: '👥' },
    { label: 'Checkin Manual', href: '/manual-checkin', icon: '✍️' },
    { label: 'Comunicação', href: '/communication', icon: '📞' },
  ];

  return (
    <div className="w-64 bg-card border-r border-border min-h-screen p-4">
      {/* Logo */}
      <div className="mb-8">
        <Logo size={48} variant="sidebar" />
      </div>

      {/* Menu de Navegação */}
      <nav className="space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`px-5 py-3 rounded-lg font-semibold transition text-muted-foreground hover:bg-accent hover:text-accent-foreground text-base tracking-tight flex items-center space-x-3
              ${pathname.startsWith(item.href) ? 'bg-accent text-accent-foreground font-extrabold shadow' : ''}`}
          >
            <span className="text-lg">{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
} 