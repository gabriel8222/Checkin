'use client';

import { useEffect, useState } from 'react';
import { superadminMetrics } from '@/services/superadminApi';
import {
  Users,
  Hotel,
  TrendingUp,
  Activity,
  Calendar,
  ShoppingCart,
} from 'lucide-react';
import { toast } from 'sonner';

export default function MetricsPage() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'day' | 'week' | 'month' | 'year'>('month');
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().setDate(new Date().getDate() - 30)),
    end: new Date(),
  });

  useEffect(() => {
    loadMetrics();
  }, [period]);

  const loadMetrics = async () => {
    setLoading(true);
    try {
      const [summary, detailed, growth, activity] = await Promise.all([
        superadminMetrics.getSummary(),
        superadminMetrics.getDetailedUsage(),
        superadminMetrics.getGrowth(),
        superadminMetrics.getActivity(),
      ]);

      setMetrics({
        summary: summary || {},
        detailed: detailed || {
          avgBookingsPerHotel: 0,
          avgConsumptionsPerBooking: 0,
          avgRevenuePerHotel: 0,
          avgRevenuePerBooking: 0,
        },
        growth: growth || {},
        activity: activity || {},
      });
    } catch (error: any) {
      console.error('Error loading metrics:', error);
      toast.error('Erro ao carregar métricas', {
        description: error.response?.data?.message || 'Falha ao carregar dados',
      });
      
      // Mock data for development
      setMetrics({
        summary: {
          totalUsers: 245,
          totalHotels: 12,
          totalBookings: 1540,
          totalConsumptions: 3280,
          revenue: 548950,
          activeUsers: 198,
          newUsers: 42,
        },
        detailed: {
          avgBookingsPerHotel: 128.3,
          avgConsumptionsPerBooking: 2.13,
          avgRevenuePerHotel: 45745.83,
          avgRevenuePerBooking: 356.46,
        },
        growth: {
          usersGrowth: 18.5,
          hotelsGrowth: 25.0,
          bookingsGrowth: 32.7,
          revenueGrowth: 28.3,
        },
        activity: {
          lastDayActiveUsers: 87,
          lastWeekActiveUsers: 156,
          lastMonthActiveUsers: 198,
        },
      });
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const MetricCard = ({ 
    title, 
    value, 
    subtitle, 
    icon: Icon, 
    color,
    growth 
  }: any) => (
    <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:border-orange-500 transition-all">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 ${color} rounded-lg flex items-center justify-center`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        {growth !== undefined && (
          <span className={`text-sm font-medium ${growth >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {growth >= 0 ? '+' : ''}{growth.toFixed(1)}%
          </span>
        )}
      </div>
      <h3 className="text-gray-400 text-sm font-medium mb-1">{title}</h3>
      <p className="text-2xl font-bold text-white mb-1">{value}</p>
      {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Carregando métricas...</p>
        </div>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="text-center text-gray-400 mt-10">
        <p>Erro ao carregar métricas</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Métricas de Uso</h1>
          <p className="text-gray-400 mt-1">Análise detalhada do sistema</p>
        </div>
        
        {/* Period Selector */}
        <div className="flex space-x-2">
          {['day', 'week', 'month', 'year'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p as typeof period)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                period === p
                  ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {p === 'day' ? 'Hoje' : p === 'week' ? 'Semana' : p === 'month' ? 'Mês' : 'Ano'}
            </button>
          ))}
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total de Usuários"
          value={metrics.summary.totalUsers}
          subtitle={`${metrics.summary.activeUsers} ativos`}
          icon={Users}
          color="bg-gradient-to-br from-blue-500 to-blue-600"
          growth={metrics.growth.usersGrowth}
        />
        <MetricCard
          title="Total de Hotéis"
          value={metrics.summary.totalHotels}
          subtitle="Hotéis cadastrados"
          icon={Hotel}
          color="bg-gradient-to-br from-purple-500 to-purple-600"
          growth={metrics.growth.hotelsGrowth}
        />
        <MetricCard
          title="Reservas Realizadas"
          value={metrics.summary.totalBookings}
          subtitle="Total de reservas"
          icon={Calendar}
          color="bg-gradient-to-br from-green-500 to-green-600"
          growth={metrics.growth.bookingsGrowth}
        />
        <MetricCard
          title="Receita Total"
          value={formatCurrency(metrics.summary.revenue)}
          subtitle="Receita acumulada"
          icon={TrendingUp}
          color="bg-gradient-to-br from-orange-500 to-orange-600"
          growth={metrics.growth.revenueGrowth}
        />
      </div>

      {/* Detailed Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Usage Metrics */}
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-6">Métricas de Uso</h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg">
              <div>
                <p className="text-sm text-gray-400">Média de Reservas por Hotel</p>
                <p className="text-2xl font-bold text-white mt-1">
                  {(metrics?.detailed?.avgBookingsPerHotel || 0).toFixed(1)}
                </p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Calendar className="h-6 w-6 text-white" />
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg">
              <div>
                <p className="text-sm text-gray-400">Média de Consumos por Reserva</p>
                <p className="text-2xl font-bold text-white mt-1">
                  {(metrics?.detailed?.avgConsumptionsPerBooking || 0).toFixed(2)}
                </p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                <ShoppingCart className="h-6 w-6 text-white" />
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg">
              <div>
                <p className="text-sm text-gray-400">Receita Média por Hotel</p>
                <p className="text-2xl font-bold text-white mt-1">
                  {formatCurrency(metrics?.detailed?.avgRevenuePerHotel || 0)}
                </p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg">
              <div>
                <p className="text-sm text-gray-400">Ticket Médio por Reserva</p>
                <p className="text-2xl font-bold text-white mt-1">
                  {formatCurrency(metrics?.detailed?.avgRevenuePerBooking || 0)}
                </p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Activity Metrics */}
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-6">Atividade de Usuários</h3>
          
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-400">Últimas 24 horas</span>
                <span className="text-white font-medium">{metrics.activity.lastDayActiveUsers} usuários</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-3">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${(metrics.activity.lastDayActiveUsers / metrics.summary.activeUsers) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-400">Última semana</span>
                <span className="text-white font-medium">{metrics.activity.lastWeekActiveUsers} usuários</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-3">
                <div 
                  className="bg-gradient-to-r from-purple-500 to-purple-600 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${(metrics.activity.lastWeekActiveUsers / metrics.summary.activeUsers) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-400">Último mês</span>
                <span className="text-white font-medium">{metrics.activity.lastMonthActiveUsers} usuários</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-3">
                <div 
                  className="bg-gradient-to-r from-orange-500 to-orange-600 h-3 rounded-full transition-all duration-300"
                  style={{ width: `100%` }}
                />
              </div>
            </div>

            <div className="pt-4 border-t border-gray-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Activity className="h-5 w-5 text-green-400 mr-2" />
                  <span className="text-sm text-gray-400">Usuários Ativos</span>
                </div>
                <span className="text-xl font-bold text-white">{metrics.summary.activeUsers}</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Users className="h-5 w-5 text-blue-400 mr-2" />
                <span className="text-sm text-gray-400">Novos Usuários</span>
              </div>
              <span className="text-xl font-bold text-white">+{metrics.summary.newUsers}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Growth Trends */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-6">Crescimento no Período</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-green-400 mb-2">
              +{(metrics?.growth?.usersGrowth || 0).toFixed(1)}%
            </div>
            <div className="text-sm text-gray-400">Crescimento de Usuários</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-400 mb-2">
              +{(metrics?.growth?.hotelsGrowth || 0).toFixed(1)}%
            </div>
            <div className="text-sm text-gray-400">Crescimento de Hotéis</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-400 mb-2">
              +{(metrics?.growth?.bookingsGrowth || 0).toFixed(1)}%
            </div>
            <div className="text-sm text-gray-400">Crescimento de Reservas</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-400 mb-2">
              +{(metrics?.growth?.revenueGrowth || 0).toFixed(1)}%
            </div>
            <div className="text-sm text-gray-400">Crescimento de Receita</div>
          </div>
        </div>
      </div>
    </div>
  );
}

