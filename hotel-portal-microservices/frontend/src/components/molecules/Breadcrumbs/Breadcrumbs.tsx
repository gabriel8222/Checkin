import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronRightIcon, HomeIcon } from '@heroicons/react/24/outline'
import { cn } from '@/utils/cn'

interface BreadcrumbItem {
  label: string
  href: string
  current?: boolean
}

interface BreadcrumbsProps {
  items?: BreadcrumbItem[]
  className?: string
}

const routeLabels: Record<string, string> = {
  dashboard: 'Dashboard',
  bookings: 'Reservas',
  'manual-checkin': 'Check-in Manual',
  history: 'Histórico',
  login: 'Login',
}

const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items, className }) => {
  const pathname = usePathname()

  // Gerar breadcrumbs automaticamente se não fornecidos
  const generateBreadcrumbs = (): BreadcrumbItem[] => {
    const paths = pathname.split('/').filter(Boolean)
    const breadcrumbs: BreadcrumbItem[] = [
      {
        label: 'Início',
        href: '/',
      },
    ]

    let currentPath = ''
    paths.forEach((path, index) => {
      currentPath += `/${path}`
      const label = routeLabels[path] || path.charAt(0).toUpperCase() + path.slice(1)
      
      breadcrumbs.push({
        label,
        href: currentPath,
        current: index === paths.length - 1,
      })
    })

    return breadcrumbs
  }

  const breadcrumbItems = items || generateBreadcrumbs()

  return (
    <nav className={cn('flex', className)} aria-label="Breadcrumb">
      <ol className="flex items-center space-x-2">
        {breadcrumbItems.map((item, index) => (
          <li key={item.href} className="flex items-center">
            {index > 0 && (
              <ChevronRightIcon className="h-4 w-4 text-neutral-400 mx-2" />
            )}
            {item.current ? (
              <span
                className="text-sm font-medium text-neutral-500"
                aria-current="page"
              >
                {item.label}
              </span>
            ) : (
              <Link
                href={item.href}
                className="text-sm text-neutral-600 hover:text-primary transition-colors flex items-center"
              >
                {index === 0 && <HomeIcon className="h-4 w-4 mr-1" />}
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export { Breadcrumbs }
export type { BreadcrumbItem, BreadcrumbsProps } 