'use client';

import { useEffect, useState } from 'react';
import { superadminDashboard, superadminMetrics, superadminHotels } from '@/services/superadminApi';
import { 
  Hotel, 
  Users, 
  TrendingUp, 
  DollarSign,
  Calendar,
  Activity,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { toast } from 'sonner';

interface DashboardData {
  totalHotels: number;
  totalUsers: number;
  totalBookings: number;
  totalRevenue: number;
  activeHotels: number;
  growth: {
    hotels: number;
    users: number;
    revenue: number;
  };
  recentActivity: any[];
}

export default function SuperAdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Load dashboard data and metrics
      const [dashboardData, metricsSummary, hotelStats] = await Promise.all([
        superadminDashboard.getData(),
        superadminMetrics.getSummary(),
        superadminHotels.getStats(),
      ]);

      // Combine data
      const combinedData: DashboardData = {
        totalHotels: hotelStats.total || 0,
        totalUsers: metricsSummary.totalUsers || 0,
        totalBookings: metricsSummary.totalBookings || 0,
        totalRevenue: metricsSummary.revenue || 0,
        activeHotels: hotelStats.active || 0,
        growth: {
          hotels: hotelStats.growth || 0,
          users: metricsSummary.userGrowth || 0,
          revenue: metricsSummary.revenueGrowth || 0,
        },
        recentActivity: dashboardData.recentActivity || [],
      };

      setData(combinedData);
    } catch (error: any) {
      console.error('Error loading dashboard:', error);
      toast.error('Erro ao carregar dashboard', {
        description: error.response?.data?.message || 'Falha ao carregar dados',
      });
      
      // Set mock data for development
      setData({
        totalHotels: 12,
        totalUsers: 45,
        totalBookings: 328,
        totalRevenue: 125450.00,
        activeHotels: 10,
        growth: {
          hotels: 15.5,
          users: 22.3,
          revenue: 18.7,
        },
        recentActivity: [],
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

  const StatCard = ({ 
    title, 
    value, 
    icon: Icon, 
    growth, 
    color 
  }: { 
    title: string; 
    value: string | number; 
    icon: any; 
    growth?: number; 
    color: string;
  }) => (
    <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:border-orange-500 transition-all">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 ${color} rounded-lg flex items-center justify-center`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        {growth !== undefined && (
          <div className={`flex items-center text-sm font-medium ${growth >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {growth >= 0 ? <ArrowUp className="h-4 w-4 mr-1" /> : <ArrowDown className="h-4 w-4 mr-1" />}
            {Math.abs(growth).toFixed(1)}%
          </div>
        )}
      </div>
      <h3 className="text-gray-400 text-sm font-medium mb-1">{title}</h3>
      <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center text-gray-400 mt-10">
        <p>Erro ao carregar dados do dashboard</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Message */}
      <div>
        <h1 className="text-2xl font-bold text-white mb-2">
          Dashboard do Sistema
        </h1>
        <p className="text-gray-400">
          Visão geral de métricas e atividades do CheckIn Express
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total de Hotéis"
          value={data.totalHotels}
          icon={Hotel}
          growth={data.growth.hotels}
          color="bg-gradient-to-br from-blue-500 to-blue-600"
        />
        <StatCard
          title="Total de Usuários"
          value={data.totalUsers}
          icon={Users}
          growth={data.growth.users}
          color="bg-gradient-to-br from-purple-500 to-purple-600"
        />
        <StatCard
          title="Reservas Totais"
          value={data.totalBookings}
          icon={Calendar}
          color="bg-gradient-to-br from-green-500 to-green-600"
        />
        <StatCard
          title="Receita Total"
          value={formatCurrency(data.totalRevenue)}
          icon={DollarSign}
          growth={data.growth.revenue}
          color="bg-gradient-to-br from-orange-500 to-orange-600"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Health */}
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-white">Status do Sistema</h3>
            <Activity className="h-5 w-5 text-green-400" />
          </div>
          
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-400">Hotéis Ativos</span>
                <span className="text-white font-medium">{data.activeHotels}/{data.totalHotels}</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(data.activeHotels / data.totalHotels) * 100}%` }}
                />
              </div>
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-400">Taxa de Ocupação</span>
                <span className="text-white font-medium">78%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: '78%' }}
                />
              </div>
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-400">Satisfação Média</span>
                <span className="text-white font-medium">4.8/5.0</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-orange-500 to-orange-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: '96%' }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-6">Atividades Recentes</h3>
          
          <div className="space-y-4">
            {data.recentActivity.length > 0 ? (
              data.recentActivity.slice(0, 5).map((activity, index) => (
                <div key={index} className="flex items-start">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 mr-3" />
                  <div className="flex-1">
                    <p className="text-sm text-white">{activity.description}</p>
                    <p className="text-xs text-gray-400 mt-1">{activity.timestamp}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="space-y-4">
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 mr-3" />
                  <div className="flex-1">
                    <p className="text-sm text-white">Novo hotel cadastrado: Grand Hotel SP</p>
                    <p className="text-xs text-gray-400 mt-1">Há 2 horas</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3" />
                  <div className="flex-1">
                    <p className="text-sm text-white">10 novos usuários registrados</p>
                    <p className="text-xs text-gray-400 mt-1">Há 5 horas</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3" />
                  <div className="flex-1">
                    <p className="text-sm text-white">Receita mensal atingiu R$ 125.450</p>
                    <p className="text-xs text-gray-400 mt-1">Há 1 dia</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Ações Rápidas</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="/superadmin/hotels"
            className="flex items-center justify-center px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg shadow-blue-500/20"
          >
            <Hotel className="h-5 w-5 mr-2" />
            Gerenciar Hotéis
          </a>
          <a
            href="/superadmin/metrics"
            className="flex items-center justify-center px-4 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all shadow-lg shadow-purple-500/20"
          >
            <TrendingUp className="h-5 w-5 mr-2" />
            Ver Métricas
          </a>
          <a
            href="/superadmin/revenue"
            className="flex items-center justify-center px-4 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all shadow-lg shadow-orange-500/20"
          >
            <DollarSign className="h-5 w-5 mr-2" />
            Ver Receitas
          </a>
        </div>
      </div>
    </div>
  );
}

