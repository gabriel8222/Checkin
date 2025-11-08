import { lazy } from 'react'

// Lazy loading dos componentes
const Dashboard = lazy(() => import('@/app/dashboard/page'))
const Bookings = lazy(() => import('@/app/bookings/page'))
const ManualCheckin = lazy(() => import('@/app/manual-checkin/page'))
const Login = lazy(() => import('@/app/(auth)/login/page'))

export interface Route {
  path: string
  component: React.ComponentType
  title: string
  icon?: string
  requiresAuth: boolean
  roles?: string[]
  children?: Route[]
}

export const routes: Route[] = [
  {
    path: '/',
    component: Dashboard,
    title: 'Dashboard',
    icon: 'HomeIcon',
    requiresAuth: true,
  },
  {
    path: '/dashboard',
    component: Dashboard,
    title: 'Dashboard',
    icon: 'HomeIcon',
    requiresAuth: true,
  },
  {
    path: '/bookings',
    component: Bookings,
    title: 'Reservas',
    icon: 'CalendarIcon',
    requiresAuth: true,
  },
  {
    path: '/manual-checkin',
    component: ManualCheckin,
    title: 'Check-in Manual',
    icon: 'UserPlusIcon',
    requiresAuth: true,
  },
  {
    path: '/login',
    component: Login,
    title: 'Login',
    requiresAuth: false,
  },
]

// Função para verificar se o usuário tem permissão para acessar uma rota
export const hasRoutePermission = (route: Route, userRole?: string): boolean => {
  if (!route.requiresAuth) return true
  if (!userRole) return false
  if (!route.roles) return true
  return route.roles.includes(userRole)
}

// Função para obter rotas baseadas no papel do usuário
export const getFilteredRoutes = (userRole?: string): Route[] => {
  return routes.filter(route => hasRoutePermission(route, userRole))
} 