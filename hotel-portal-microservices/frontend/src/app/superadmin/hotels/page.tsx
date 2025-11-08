'use client';

import { useEffect, useState } from 'react';
import { superadminHotels, Hotel, CreateHotelDto } from '@/services/superadminApi';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  RefreshCw,
  Eye,
  CheckCircle,
  XCircle,
  AlertCircle,
  Copy,
} from 'lucide-react';
import { toast } from 'sonner';

export default function HotelsPage() {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [networks, setNetworks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showNetworkModal, setShowNetworkModal] = useState(false);
  const [editingHotel, setEditingHotel] = useState<Hotel | null>(null);
  const [formData, setFormData] = useState<CreateHotelDto>({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    rooms: 0,
  });
  const [networkFormData, setNetworkFormData] = useState({
    name: '',
    description: '',
  });

  useEffect(() => {
    loadHotels();
    loadNetworks();
  }, [page, search]);

  const loadHotels = async () => {
    setLoading(true);
    try {
      const response = await superadminHotels.list({
        page,
        limit: 10,
        search: search || undefined,
      });
      setHotels(response.data || []);
      setTotal(response.total || 0);
    } catch (error: any) {
      console.error('Error loading hotels:', error);
      toast.error('Erro ao carregar hotéis', {
        description: error.response?.data?.message || 'Falha ao carregar dados',
      });
    } finally {
      setLoading(false);
    }
  };

  const loadNetworks = async () => {
    try {
      const response = await fetch('http://localhost:4010/api/v1/hotel-networks?limit=100', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('superadmin-token')}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setNetworks(data.data || []);
      }
    } catch (error) {
      console.error('Error loading networks:', error);
    }
  };

  const handleCreateNetwork = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:4010/api/v1/hotel-networks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('superadmin-token')}`,
        },
        body: JSON.stringify(networkFormData),
      });
      
      if (response.ok) {
        toast.success('Rede criada com sucesso!');
        setShowNetworkModal(false);
        setNetworkFormData({ name: '', description: '' });
        loadNetworks();
      }
    } catch (error) {
      toast.error('Erro ao criar rede');
    }
  };

  const handleCreate = () => {
    setEditingHotel(null);
    setFormData({
      name: '',
      cnpj: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      zipCode: '',
    } as any);
    setShowModal(true);
  };

  const handleEdit = (hotel: Hotel) => {
    setEditingHotel(hotel);
    setFormData({
      name: hotel.name,
      cnpj: hotel.cnpj,
      email: hotel.email,
      phone: hotel.phone,
      address: hotel.address,
      city: hotel.city,
      state: hotel.state,
      zipCode: hotel.zipCode,
      website: hotel.website,
      description: hotel.description,
      hotelNetworkId: hotel.networkId || hotel.hotelNetworkId,
    } as any);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingHotel) {
        await superadminHotels.update(editingHotel.id, formData);
        toast.success('Hotel atualizado com sucesso!');
      } else {
        await superadminHotels.create(formData);
        toast.success('Hotel criado com sucesso!');
      }
      setShowModal(false);
      loadHotels();
    } catch (error: any) {
      console.error('Error saving hotel:', error);
      toast.error('Erro ao salvar hotel', {
        description: error.response?.data?.message || 'Falha ao salvar',
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este hotel?')) return;

    try {
      await superadminHotels.delete(id);
      toast.success('Hotel excluído com sucesso!');
      loadHotels();
    } catch (error: any) {
      console.error('Error deleting hotel:', error);
      toast.error('Erro ao excluir hotel', {
        description: error.response?.data?.message || 'Falha ao excluir',
      });
    }
  };

  const handleRegenerateApiKey = async (id: string) => {
    if (!confirm('Tem certeza que deseja regenerar a API Key? A chave anterior será invalidada.')) return;

    try {
      const result = await superadminHotels.regenerateApiKey(id);
      toast.success('API Key regenerada com sucesso!');
      navigator.clipboard.writeText(result.apiKey);
      toast.info('API Key copiada para área de transferência');
      loadHotels();
    } catch (error: any) {
      console.error('Error regenerating API key:', error);
      toast.error('Erro ao regenerar API Key', {
        description: error.response?.data?.message || 'Falha ao regenerar',
      });
    }
  };

  const handleToggleStatus = async (hotel: Hotel) => {
    const newStatus = hotel.status === 'active' ? 'inactive' : 'active';
    
    try {
      await superadminHotels.updateStatus(hotel.id, newStatus);
      toast.success(`Hotel ${newStatus === 'active' ? 'ativado' : 'desativado'} com sucesso!`);
      loadHotels();
    } catch (error: any) {
      console.error('Error updating status:', error);
      toast.error('Erro ao atualizar status', {
        description: error.response?.data?.message || 'Falha ao atualizar',
      });
    }
  };

  const copyApiKey = (apiKey: string) => {
    navigator.clipboard.writeText(apiKey);
    toast.success('API Key copiada!');
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      active: 'bg-green-500/10 text-green-400 border-green-500/20',
      inactive: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
      suspended: 'bg-red-500/10 text-red-400 border-red-500/20',
    };

    const icons = {
      active: CheckCircle,
      inactive: XCircle,
      suspended: AlertCircle,
    };

    const Icon = icons[status as keyof typeof icons] || XCircle;

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status as keyof typeof styles] || styles.inactive}`}>
        <Icon className="h-3 w-3 mr-1" />
        {status === 'active' ? 'Ativo' : status === 'inactive' ? 'Inativo' : 'Suspenso'}
      </span>
    );
  };

  const getPlanBadge = (plan: string) => {
    const styles = {
      basic: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      premium: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      enterprise: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
    };

    return (
      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[plan as keyof typeof styles] || styles.basic}`}>
        {plan === 'basic' ? 'Básico' : plan === 'premium' ? 'Premium' : 'Enterprise'}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Hotéis</h1>
          <p className="text-gray-400 mt-1">Gerencie todos os hotéis do sistema</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowNetworkModal(true)}
            className="flex items-center px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg shadow-blue-500/20"
          >
            <Plus className="h-5 w-5 mr-2" />
            Nova Rede
          </button>
          <button
            onClick={handleCreate}
            className="flex items-center px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all shadow-lg shadow-orange-500/20"
          >
            <Plus className="h-5 w-5 mr-2" />
            Novo Hotel
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por nome, email ou cidade..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
      </div>

      {/* Hotels Table */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : hotels.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400">Nenhum hotel encontrado</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-700/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Hotel
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Rede
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      CNPJ
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Localização
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {hotels.map((hotel) => (
                    <tr key={hotel.id} className="hover:bg-gray-700/30 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-white">{hotel.name}</div>
                          <div className="text-sm text-gray-400">{hotel.email}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {hotel.network ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
                            {hotel.network.name}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-500">Independente</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-400 font-mono">{hotel.cnpj}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-300">
                          {hotel.city}, {hotel.state}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(hotel.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => handleEdit(hotel)}
                            className="p-2 text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                            title="Editar"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleToggleStatus(hotel)}
                            className="p-2 text-gray-400 hover:bg-gray-700 rounded-lg transition-colors"
                            title={hotel.status === 'active' ? 'Desativar' : 'Ativar'}
                          >
                            {hotel.status === 'active' ? <XCircle className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
                          </button>
                          <button
                            onClick={() => handleDelete(hotel.id)}
                            className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                            title="Excluir"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-6 py-4 border-t border-gray-700 flex items-center justify-between">
              <div className="text-sm text-gray-400">
                Mostrando {hotels.length} de {total} hotéis
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Anterior
                </button>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={hotels.length < 10}
                  className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Próxima
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-700">
              <h2 className="text-xl font-bold text-white">
                {editingHotel ? 'Editar Hotel' : 'Novo Hotel'}
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Rede Hoteleira (opcional)
                  </label>
                  <select
                    value={formData.networkId || ''}
                    onChange={(e) => setFormData({ ...formData, networkId: e.target.value || undefined })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="">Sem rede (hotel independente)</option>
                    {networks.map((network) => (
                      <option key={network.id} value={network.id}>
                        {network.name}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Hotéis podem fazer parte de uma rede ou serem independentes
                  </p>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Nome do Hotel *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Telefone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    CNPJ *
                  </label>
                  <input
                    type="text"
                    required
                    value={(formData as any).cnpj || ''}
                    onChange={(e) => setFormData({ ...formData, cnpj: e.target.value } as any)}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="00.000.000/0000-00"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Endereço *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Cidade *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Estado *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    CEP *
                  </label>
                  <input
                    type="text"
                    required
                    value={(formData as any).zipCode || ''}
                    onChange={(e) => setFormData({ ...formData, zipCode: e.target.value } as any)}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="00000-000"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all"
                >
                  {editingHotel ? 'Atualizar' : 'Criar Hotel'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Criar Rede */}
      {showNetworkModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl w-full max-w-md">
            <div className="p-6 border-b border-gray-700">
              <h2 className="text-xl font-bold text-white">Nova Rede Hoteleira</h2>
            </div>

            <form onSubmit={handleCreateNetwork} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Nome da Rede *
                </label>
                <input
                  type="text"
                  required
                  value={networkFormData.name}
                  onChange={(e) => setNetworkFormData({ ...networkFormData, name: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ex: Grand Hotels Group"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Descrição
                </label>
                <textarea
                  value={networkFormData.description}
                  onChange={(e) => setNetworkFormData({ ...networkFormData, description: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="Descrição da rede hoteleira..."
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowNetworkModal(false)}
                  className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all"
                >
                  Criar Rede
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

