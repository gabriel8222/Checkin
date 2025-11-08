"use client";

import { useEffect, useState, useCallback } from 'react';
import Layout from '@/components/Layout';
import { LineChart, BarChart } from '@/components/charts';
import RealTimeEvents from '@/components/RealTimeEvents';
import { useAuth } from '@/store/auth';
import { dashboardService, DashboardData } from '@/services/dashboardService';

export default function DashboardPage() {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  // Estado para controle de eventos em tempo real
  const [showEvents, setShowEvents] = useState(true);

  // Função para carregar dados do dashboard
  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('🔄 Carregando dados reais do dashboard...');
      const data = await dashboardService.getDashboardData();
      console.log('✅ Dados reais obtidos:', data);
      setDashboardData(data);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('❌ Erro ao carregar dados do dashboard:', error);
      setError('Erro ao carregar dados do dashboard. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Carregar dados iniciais
  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Atualizar dados periodicamente
  useEffect(() => {
    const interval = setInterval(loadDashboardData, 30000); // Atualizar a cada 30 segundos
    return () => clearInterval(interval);
  }, [loadDashboardData]);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  // Função para formatar valores monetários
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  // Função para calcular a variação percentual (mock para demonstração)
  const calculateChange = (current: number, previous: number = current * 0.9) => {
    const change = ((current - previous) / previous) * 100;
    return {
      value: change > 0 ? `+${change.toFixed(1)}%` : `${change.toFixed(1)}%`,
      type: change >= 0 ? 'positive' : 'negative' as const,
    };
  };

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-orange-600">Dashboard</h1>
            <p className="text-gray-600 mt-1">
              Bem-vindo, <span className="text-orange-600 font-medium">{user?.email}</span>!
            </p>
            <p className="text-gray-600">
              Hotel: <span className="text-orange-600 font-medium">{user?.hotel?.nomeHotel}</span>
            </p>
            <p className="text-gray-500 text-sm mt-1">
              Última atualização: {formatTime(lastUpdate)}
              <span className="inline-flex items-center ml-2">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-1"></span>
                <span className="text-xs">Dados em tempo real</span>
              </span>
            </p>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={loadDashboardData}
              disabled={loading}
              className="flex items-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-50"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span>{loading ? 'Atualizando...' : 'Atualizar'}</span>
            </button>
            
            <button
              onClick={() => setShowEvents(!showEvents)}
              className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
              </svg>
              <span>{showEvents ? 'Ocultar' : 'Mostrar'} Eventos</span>
            </button>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Erro ao carregar dados</h3>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
              <div className="ml-auto pl-3">
                <button
                  onClick={loadDashboardData}
                  className="text-sm text-red-800 hover:text-red-600 font-medium"
                >
                  Tentar novamente
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && !error && (
          <div className="flex items-center justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
            <span className="ml-2 text-gray-500">Carregando dados reais...</span>
          </div>
        )}

        {/* Stats Grid */}
        {!loading && !error && dashboardData && dashboardData.estatisticas && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Total de Hospedagens */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">🏨</div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total de Hospedagens</p>
                    <p className="text-2xl font-bold text-gray-900">{dashboardData.estatisticas?.totalHospedagens || 0}</p>
                  </div>
                </div>
                <div className="text-green-600 text-sm">
                  <span>+12%</span>
                  <svg className="w-4 h-4 ml-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Hospedagens Ativas */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">✅</div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Hospedagens Ativas</p>
                    <p className="text-2xl font-bold text-gray-900">{dashboardData.estatisticas?.hospedagensAtivas || 0}</p>
                  </div>
                </div>
                <div className="text-green-600 text-sm">
                  <span>+5%</span>
                  <svg className="w-4 h-4 ml-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Check-ins Hoje */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">📥</div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Check-ins Hoje</p>
                    <p className="text-2xl font-bold text-gray-900">{dashboardData.estatisticas?.checkinsHoje || 0}</p>
                  </div>
                </div>
                <div className="text-green-600 text-sm">
                  <span>+8%</span>
                  <svg className="w-4 h-4 ml-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Check-outs Hoje */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">📤</div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Check-outs Hoje</p>
                    <p className="text-2xl font-bold text-gray-900">{dashboardData.estatisticas?.checkoutsHoje || 0}</p>
                  </div>
                </div>
                <div className="text-red-600 text-sm">
                  <span>-2%</span>
                  <svg className="w-4 h-4 ml-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0v-8m0 8l-8-8-4 4-6-6" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Receita do Mês */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">💰</div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Receita do Mês</p>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(dashboardData.estatisticas?.receitaMes || 0)}</p>
                  </div>
                </div>
                <div className="text-green-600 text-sm">
                  <span>+15%</span>
                  <svg className="w-4 h-4 ml-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Ocupação Atual */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">📊</div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Ocupação Atual</p>
                    <p className="text-2xl font-bold text-gray-900">{dashboardData.estatisticas?.ocupacaoAtual || 0}%</p>
                  </div>
                </div>
                <div className="text-green-600 text-sm">
                  <span>+3%</span>
                  <svg className="w-4 h-4 ml-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Charts and Events */}
        {!loading && !error && dashboardData && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Charts */}
            <div className="lg:col-span-2 space-y-6">
              {/* Hospedagens por Mês */}
              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 h-80">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Hospedagens por Mês</h3>
                <div className="h-64 w-full">
                  <LineChart
                    data={dashboardData.graficos?.hospedagensPorMes || []}
                    xKey="nome"
                    yKey="total"
                    color="#FF8008"
                    height={256}
                  />
                </div>
              </div>

              {/* Check-ins por Dia */}
              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 h-80">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Check-ins por Dia</h3>
                <div className="h-64 w-full">
                  <BarChart
                    data={dashboardData.graficos?.checkinsPorDia || []}
                    xKey="nome"
                    yKey="total"
                    color="#3B82F6"
                    height={256}
                  />
                </div>
              </div>
            </div>

            {/* Real-time Events */}
            <div className="lg:col-span-1 h-full">
              {showEvents && <RealTimeEvents className="h-full" />}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && !dashboardData && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📊</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum dado disponível</h3>
            <p className="text-gray-500">Não há dados para exibir no momento.</p>
          </div>
        )}
      </div>
    </Layout>
  );
} 