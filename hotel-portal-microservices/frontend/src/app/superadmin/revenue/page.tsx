'use client';

import { useEffect, useState } from 'react';
import { superadminReports, superadminHotels, Hotel } from '@/services/superadminApi';
import {
  DollarSign,
  TrendingUp,
  Calendar,
  Filter,
  Download,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'sonner';

interface RevenueData {
  totalRevenue: number;
  periodRevenue: number;
  avgRevenuePerHotel: number;
  avgRevenuePerBooking: number;
  revenueByHotel: Array<{
    hotelId: string;
    hotelName: string;
    revenue: number;
    bookings: number;
  }>;
  revenueByMonth: Array<{
    month: string;
    revenue: number;
  }>;
}

export default function RevenuePage() {
  const [revenueData, setRevenueData] = useState<RevenueData>({
    totalRevenue: 0,
    periodRevenue: 0,
    avgRevenuePerHotel: 0,
    avgRevenuePerBooking: 0,
    revenueByHotel: [],
    revenueByMonth: [],
  });
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    hotelId: '',
    startDate: new Date(new Date().setMonth(new Date().getMonth() - 3)),
    endDate: new Date(),
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if ((hotels?.length || 0) > 0) {
      loadRevenue();
    }
  }, [filters]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load hotels list
      const hotelsResponse = await superadminHotels.list({ limit: 100 });
      setHotels(hotelsResponse.data || []);
      
      // Load revenue data
      await loadRevenue();
    } catch (error: any) {
      console.error('Error loading data:', error);
      toast.error('Erro ao carregar dados', {
        description: error.response?.data?.message || 'Falha ao carregar',
      });
      
      // Mock data for development
      setRevenueData({
        totalRevenue: 548950,
        periodRevenue: 125450,
        avgRevenuePerHotel: 45745.83,
        avgRevenuePerBooking: 356.46,
        revenueByHotel: [
          { hotelId: '1', hotelName: 'Grand Hotel SP', revenue: 85420, bookings: 245 },
          { hotelId: '2', hotelName: 'Beach Resort RJ', revenue: 72350, bookings: 198 },
          { hotelId: '3', hotelName: 'City Inn BH', revenue: 45680, bookings: 132 },
          { hotelId: '4', hotelName: 'Mountain Lodge', revenue: 38900, bookings: 108 },
          { hotelId: '5', hotelName: 'Urban Suites', revenue: 32450, bookings: 95 },
        ],
        revenueByMonth: [
          { month: 'Jan', revenue: 42300 },
          { month: 'Fev', revenue: 38750 },
          { month: 'Mar', revenue: 44400 },
        ],
      });
      setLoading(false);
    }
  };

  const loadRevenue = async () => {
    try {
      const params: any = {
        startDate: filters.startDate,
        endDate: filters.endDate,
      };
      
      if (filters.hotelId) {
        params.hotelId = filters.hotelId;
      }

      console.log('📊 Buscando receitas com filtros:', params);
      const response = await superadminReports.getRevenue(params);
      console.log('💰 Receitas recebidas:', response);
      
      // Normalizar dados para evitar undefined
      const normalizedData = {
        totalRevenue: response.totalRevenue || 0,
        periodRevenue: response.periodRevenue || 0,
        avgRevenuePerHotel: response.avgRevenuePerHotel || 0,
        avgRevenuePerBooking: response.avgRevenuePerBooking || 0,
        revenueByHotel: response.revenueByHotel || [],
        revenueByMonth: response.revenueByMonth || [],
      };
      
      // Se não houver dados, mostrar mensagem informativa
      if (normalizedData.totalRevenue === 0 && normalizedData.revenueByHotel.length === 0) {
        toast.info('Sem dados de receita', {
          description: 'Ainda não há bookings ou consumptions registrados no sistema.',
        });
      }
      
      setRevenueData(normalizedData);
    } catch (error: any) {
      console.error('Error loading revenue:', error);
      toast.error('Erro ao carregar receitas', {
        description: error.response?.data?.message || 'Falha ao carregar',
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

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('pt-BR');
  };

  const exportToCSV = () => {
    if (!revenueData) return;

    const csv = [
      ['Hotel', 'Receita', 'Reservas', 'Ticket Médio'],
      ...(revenueData?.revenueByHotel || []).map(item => [
        item.hotelName,
        item.revenue.toString(),
        item.bookings.toString(),
        (item.revenue / item.bookings).toFixed(2),
      ]),
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receitas_${formatDate(filters.startDate)}_${formatDate(filters.endDate)}.csv`;
    a.click();
    
    toast.success('Relatório exportado com sucesso!');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Carregando receitas...</p>
        </div>
      </div>
    );
  }

  if (!revenueData) {
    return (
      <div className="text-center text-gray-400 mt-10">
        <p>Erro ao carregar dados de receita</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Receitas</h1>
          <p className="text-gray-400 mt-1">Análise de receitas por hotel e período</p>
        </div>
        
        <div className="flex space-x-2">
          <button
            onClick={loadRevenue}
            className="flex items-center px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </button>
          <button
            onClick={exportToCSV}
            className="flex items-center px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all shadow-lg shadow-orange-500/20"
          >
            <Download className="h-4 w-4 mr-2" />
            Exportar CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
        <div className="flex items-center mb-4">
          <Filter className="h-5 w-5 text-orange-400 mr-2" />
          <h3 className="text-lg font-semibold text-white">Filtros</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Hotel
            </label>
            <select
              value={filters.hotelId}
              onChange={(e) => setFilters({ ...filters, hotelId: e.target.value })}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="">Todos os hotéis</option>
              {(hotels || []).map((hotel) => (
                <option key={hotel.id} value={hotel.id}>
                  {hotel.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Data Inicial
            </label>
            <input
              type="date"
              value={filters.startDate.toISOString().split('T')[0]}
              onChange={(e) => setFilters({ ...filters, startDate: new Date(e.target.value) })}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Data Final
            </label>
            <input
              type="date"
              value={filters.endDate.toISOString().split('T')[0]}
              onChange={(e) => setFilters({ ...filters, endDate: new Date(e.target.value) })}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:border-orange-500 transition-all">
          <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center mb-4">
            <DollarSign className="h-6 w-6 text-white" />
          </div>
          <h3 className="text-gray-400 text-sm font-medium mb-1">Receita Total</h3>
          <p className="text-2xl font-bold text-white">{formatCurrency(revenueData.totalRevenue)}</p>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:border-green-500 transition-all">
          <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center mb-4">
            <TrendingUp className="h-6 w-6 text-white" />
          </div>
          <h3 className="text-gray-400 text-sm font-medium mb-1">Receita no Período</h3>
          <p className="text-2xl font-bold text-white">{formatCurrency(revenueData.periodRevenue)}</p>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:border-blue-500 transition-all">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mb-4">
            <DollarSign className="h-6 w-6 text-white" />
          </div>
          <h3 className="text-gray-400 text-sm font-medium mb-1">Média por Hotel</h3>
          <p className="text-2xl font-bold text-white">{formatCurrency(revenueData.avgRevenuePerHotel)}</p>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:border-purple-500 transition-all">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center mb-4">
            <Calendar className="h-6 w-6 text-white" />
          </div>
          <h3 className="text-gray-400 text-sm font-medium mb-1">Ticket Médio</h3>
          <p className="text-2xl font-bold text-white">{formatCurrency(revenueData.avgRevenuePerBooking)}</p>
        </div>
      </div>

      {/* Revenue by Hotel */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-gray-700">
          <h3 className="text-lg font-semibold text-white">Receita por Hotel</h3>
        </div>

        {(revenueData?.revenueByHotel?.length || 0) === 0 ? (
          <div className="p-10 text-center">
            <p className="text-gray-400 mb-2">📊 Ainda não há dados de receita registrados</p>
            <p className="text-sm text-gray-500">
              As receitas aparecerão quando houver bookings ou consumptions no sistema
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
            <thead className="bg-gray-700/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Hotel
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Receita
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Reservas
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Ticket Médio
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">
                  % do Total
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {(revenueData?.revenueByHotel || []).map((item, index) => (
                <tr key={index} className="hover:bg-gray-700/30 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-white">{item.hotelName}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="text-sm text-white font-semibold">{formatCurrency(item.revenue)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="text-sm text-gray-300">{item.bookings}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="text-sm text-gray-300">
                      {formatCurrency(item.revenue / item.bookings)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="text-sm font-medium text-orange-400">
                      {((item.revenue / revenueData.totalRevenue) * 100).toFixed(1)}%
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}
      </div>

      {/* Revenue Chart (Simple Bar Visualization) */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-6">Receita por Mês</h3>
        
        <div className="space-y-4">
          {(revenueData?.revenueByMonth || []).map((item, index) => {
            const maxRevenue = Math.max(...(revenueData?.revenueByMonth || []).map(m => m.revenue));
            const percentage = (item.revenue / maxRevenue) * 100;
            
            return (
              <div key={index}>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">{item.month}</span>
                  <span className="text-white font-medium">{formatCurrency(item.revenue)}</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-4">
                  <div 
                    className="bg-gradient-to-r from-orange-500 to-orange-600 h-4 rounded-full transition-all duration-300 flex items-center justify-end pr-2"
                    style={{ width: `${percentage}%` }}
                  >
                    <span className="text-xs text-white font-medium">
                      {percentage.toFixed(0)}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

