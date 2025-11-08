"use client";
import Layout from '@/components/Layout';
import { useAuth } from '@/store/auth';
import { useConsumptions, useConsumptionCategories } from '@/hooks/useConsumptions';
import { useMenuItems } from '@/hooks/useMenuItems';
import { useState, useEffect } from 'react';

export default function ConsumptionPage() {
  const { user } = useAuth();
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [itemSearch, setItemSearch] = useState('');
  const [showItemDropdown, setShowItemDropdown] = useState(false);
  const [bookings, setBookings] = useState<any[]>([]);
  const [guests, setGuests] = useState<any[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [filters, setFilters] = useState({
    guestName: '',
    categoryId: '',
    dateFrom: '',
    dateTo: '',
  });

  const {
    consumptions,
    loading,
    error,
    total,
    currentPage,
    setCurrentPage,
    fetchConsumptions,
    createConsumption,
    updateConsumption,
    deleteConsumption,
  } = useConsumptions(filters);

  const {
    categories,
    loading: categoriesLoading,
    error: categoriesError,
  } = useConsumptionCategories();

  const {
    items: menuItems,
    loading: menuItemsLoading,
    error: menuItemsError,
  } = useMenuItems({ isActive: true });

  useEffect(() => {
    if (!user) return;
    fetchConsumptions();
    loadBookingsForConsumption();
  }, [user, filters]);

  const loadBookingsForConsumption = async () => {
    console.log('🔄 Iniciando carregamento de reservas...');
    console.log('👤 Usuário:', user);
    console.log('🔑 Token:', localStorage.getItem('hotel-portal-token') ? 'Presente' : 'AUSENTE');
    
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';
      const url = `${apiUrl}/bookings`;
      
      console.log('🌐 URL da requisição:', url);
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('hotel-portal-token')}`,
          'Content-Type': 'application/json',
        },
      });
      
      console.log('📡 Status da resposta:', response.status, response.statusText);
      
      if (response.ok) {
        const data = await response.json();
        console.log('📦 Dados brutos recebidos:', data);
        
        const allBookings = data.data || data.bookings || data || [];
        
        console.log('📊 Total de reservas no banco:', allBookings.length);
        
        if (allBookings.length > 0) {
          console.log('📋 Primeiras reservas:', allBookings.slice(0, 3).map((b: any) => ({
            id: b.id?.substring(0, 8),
            status: b.status,
            guestName: b.guestName || b.guest?.name,
            room: b.roomNumber || b.room?.number,
            hotelId: b.hotelId,
            guestId: b.guestId,
          })));
        }
        
        // Filtrar apenas reservas que podem ter consumo
        const activeBookings = allBookings.filter((booking: any) => {
          const status = (booking.status || '').toLowerCase();
          const isActive = (
            status.includes('confirm') || 
            status.includes('check-in') || 
            status.includes('realizado') ||
            status === 'confirmed' ||
            status === 'checked-in'
          );
          console.log(`  - Reserva ${booking.id?.substring(0, 8)}: status="${booking.status}" → ${isActive ? '✅ ATIVA' : '❌ INATIVA'}`);
          return isActive;
        });
        
        console.log('✅ Reservas ativas encontradas:', activeBookings.length);
        
        if (activeBookings.length === 0) {
          console.warn('⚠️ Nenhuma reserva ativa. Mostrando TODAS as', allBookings.length, 'reservas como fallback');
          setBookings(allBookings);
        } else {
          setBookings(activeBookings);
        }
      } else {
        const errorText = await response.text();
        console.error('❌ Erro HTTP:', response.status, response.statusText);
        console.error('❌ Corpo da resposta:', errorText);
        // Mesmo com erro, tentar carregar dados mock
        setBookings([]);
      }
    } catch (error: any) {
      console.error('❌ ERRO CRÍTICO ao carregar reservas:', error);
      console.error('❌ Mensagem:', error?.message);
      console.error('❌ Stack:', error?.stack);
      setBookings([]);
    }
  };

  // Fechar dropdown quando clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      // Não fechar se clicar dentro do dropdown ou no input de busca
      if (showItemDropdown && !target.closest('.dropdown-container')) {
        setShowItemDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showItemDropdown]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleAddConsumption = () => {
    setShowAddModal(true);
    setSelectedItem(null);
    setItemSearch('');
    setShowItemDropdown(false);
    setSelectedBooking(null);
  };

  const handleItemSearch = (value: string) => {
    setItemSearch(value);
    setShowItemDropdown(value.length > 0);
  };

  const handleItemSelect = (item: any) => {
    console.log('Item selecionado:', item);
    setSelectedItem(item);
    setItemSearch(item.name);
    setShowItemDropdown(false);
    
    // Feedback visual
    setTimeout(() => {
      console.log('Item selecionado com sucesso:', item.name);
    }, 100);
  };

  const filteredMenuItems = menuItems.filter(item =>
    item.name.toLowerCase().includes(itemSearch.toLowerCase()) ||
    item.description?.toLowerCase().includes(itemSearch.toLowerCase())
  );

  // Debug: log dos itens disponíveis
  useEffect(() => {
    console.log('Menu items carregados:', menuItems);
    console.log('Itens filtrados:', filteredMenuItems);
  }, [menuItems, filteredMenuItems]);

  const handleEditConsumption = (id: string) => {
    // TODO: Implement edit modal
    console.log('Edit consumption:', id);
  };

  const handleDeleteConsumption = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir este consumo?')) {
      try {
        await deleteConsumption(id);
      } catch (error) {
        console.error('Error deleting consumption:', error);
      }
    }
  };

  const handleSubmitAddConsumption = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Validar se uma reserva foi selecionada
    if (!selectedBooking) {
      alert('Por favor, selecione uma reserva/hospedagem.');
      return;
    }

    const formData = new FormData(e.currentTarget);
    const quantity = parseInt(formData.get('quantity') as string) || 1;
    const unitPrice = selectedItem 
      ? (selectedItem.unitPrice || selectedItem.price) 
      : parseFloat(formData.get('unitPrice') as string);
    
    // Pegar categoria - se não tiver item selecionado, usar categoria padrão
    let categoryId = selectedItem ? selectedItem.categoryId : formData.get('categoryId') as string;
    
    // Se não tiver categoria, usar uma categoria padrão (ou criar dinamicamente)
    if (!categoryId) {
      categoryId = await getOrCreateDefaultCategory();
    }
    
    const consumptionData = {
      // Campos obrigatórios - pegar da reserva selecionada
      bookingId: selectedBooking.id,
      hotelId: selectedBooking.hotelId,
      guestId: selectedBooking.guestId,
      categoryId,
      description: selectedItem ? selectedItem.name : (formData.get('description') as string || 'Consumo manual'),
      quantity,
      unitPrice,
      
      // Campos opcionais
      totalPrice: unitPrice * quantity,
      itemId: selectedItem ? selectedItem.id : undefined,
      notes: formData.get('notes') as string || undefined,
    };

    console.log('📤 Enviando consumo:', consumptionData);
    console.log('📋 Dados da reserva:', {
      bookingId: selectedBooking.id,
      hotelId: selectedBooking.hotelId,
      guestId: selectedBooking.guestId,
    });

    try {
      // PASSO 1: Sincronizar o booking para o consumption-service
      console.log('🔄 PASSO 1: Sincronizando booking para consumption-service...');
      
      const syncBookingResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1'}/sync/booking`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('hotel-portal-token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: selectedBooking.id,
          hotelId: selectedBooking.hotelId,
          roomId: selectedBooking.roomId || selectedBooking.room?.id || 'room-default',
          guestId: selectedBooking.guestId,
          checkIn: selectedBooking.checkIn,
          checkOut: selectedBooking.checkOut,
          adults: selectedBooking.adults || 1,
          children: selectedBooking.children || 0,
          status: selectedBooking.status,
          totalAmount: selectedBooking.totalAmount || selectedBooking.total || 0,
          currency: 'BRL',
        }),
      });
      
      if (syncBookingResponse.ok) {
        console.log('✅ Booking sincronizado com sucesso!');
      } else {
        const errorData = await syncBookingResponse.json().catch(() => ({}));
        console.warn('⚠️ Erro ao sincronizar booking (tentando criar consumo mesmo assim):', errorData);
      }
      
      // PASSO 2: Criar o consumo
      console.log('🔄 PASSO 2: Criando consumo...');
      await createConsumption(consumptionData);
      
      setShowAddModal(false);
      setSelectedItem(null);
      setItemSearch('');
      setSelectedBooking(null);
      alert('✅ Consumo adicionado com sucesso!');
    } catch (error: any) {
      console.error('❌ Error creating consumption:', error);
      const errorMessage = error?.response?.data?.message || error?.message || 'Erro ao criar consumo';
      alert(`❌ Erro: ${errorMessage}\n\nDetalhes: ${JSON.stringify(error?.response?.data || {})}`);
    }
  };

  const getOrCreateDefaultCategory = async (): Promise<string> => {
    // Por enquanto, retornar um UUID fixo ou buscar da API
    // TODO: Implementar criação dinâmica de categoria
    console.warn('⚠️ Nenhuma categoria selecionada. Usando categoria padrão.');
    
    // Tentar buscar categorias existentes
    if (categories && categories.length > 0) {
      return categories[0].id;
    }
    
    // Retornar um placeholder - idealmente deveria criar uma categoria "Outros"
    return '00000000-0000-0000-0000-000000000000'; // UUID nulo - backend deve tratar
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'confirmed': return 'Confirmado';
      case 'pending': return 'Pendente';
      case 'cancelled': return 'Cancelado';
      default: return status;
    }
  };

  if (loading) {
    return <Layout><div className="py-20 text-center text-neutral-400">Carregando consumos...</div></Layout>;
  }

  if (error) {
    return <Layout><div className="py-20 text-center text-red-400">{error}</div></Layout>;
  }

  return (
    <>
      <Layout>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-primary-dark mb-2">Consumos</h1>
          <p className="text-neutral-600">Gerencie os consumos dos hóspedes</p>
        </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-6 mb-8 shadow-sm border border-neutral-100">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">Nome do hóspede</label>
            <input
              type="text"
              value={filters.guestName}
              onChange={(e) => handleFilterChange('guestName', e.target.value)}
              placeholder="Digite o nome..."
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">Categoria</label>
            <select
              value={filters.categoryId}
              onChange={(e) => handleFilterChange('categoryId', e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="">Todas as categorias</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">Data inicial</label>
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">Data final</label>
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => handleFilterChange('dateTo', e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          <div className="flex items-end">
            <button 
              onClick={() => fetchConsumptions()}
              className="w-full bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors"
            >
              Filtrar
            </button>
          </div>
        </div>
      </div>

      {/* Consumptions Table */}
      <div className="bg-white rounded-xl shadow-sm border border-neutral-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-100 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-neutral-800">Lista de Consumos</h2>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-neutral-500">Total: {total} consumos</span>
            <button
              onClick={handleAddConsumption}
              className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors"
            >
              Adicionar Consumo
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-neutral-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Hóspede</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Item</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Quantidade</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Preço Unit.</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Total</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Data</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {consumptions.map((consumption) => (
                <tr key={consumption.id} className="hover:bg-neutral-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-neutral-900">{consumption.guest?.name || 'N/A'}</div>
                    <div className="text-sm text-neutral-500">{consumption.guest?.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-neutral-900">{consumption.itemName}</div>
                    {consumption.description && (
                      <div className="text-sm text-neutral-500">{consumption.description}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-neutral-900">{consumption.quantity}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-neutral-900">R$ {consumption.unitPrice.toFixed(2)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-neutral-900">R$ {consumption.totalPrice.toFixed(2)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-neutral-900">{new Date(consumption.createdAt).toLocaleString()}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(consumption.status)}`}>
                      {getStatusText(consumption.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEditConsumption(consumption.id)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeleteConsumption(consumption.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {consumptions.length === 0 && (
          <div className="px-6 py-12 text-center text-neutral-500">
            Nenhum consumo encontrado
          </div>
        )}
      </div>

      {/* Pagination */}
      {total > 10 && (
        <div className="mt-6 flex justify-center">
          <div className="flex space-x-2">
            <button
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-50"
            >
              Anterior
            </button>
            <span className="px-3 py-2 text-sm text-neutral-700">
              Página {currentPage} de {Math.ceil(total / 10)}
            </span>
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage >= Math.ceil(total / 10)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-50"
            >
              Próxima
            </button>
          </div>
        </div>
      )}
    </Layout>

    {/* Add Consumption Modal */}
    {showAddModal && (
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        onClick={() => {
          setShowAddModal(false);
          setSelectedBooking(null);
          setSelectedItem(null);
          setItemSearch('');
        }}
      >
        <div 
          className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Adicionar Consumo</h3>
            <button
              onClick={() => {
                setShowAddModal(false);
                setSelectedBooking(null);
                setSelectedItem(null);
                setItemSearch('');
              }}
              className="text-neutral-400 hover:text-neutral-600 transition-colors"
              type="button"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
            <form onSubmit={handleSubmitAddConsumption} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Reserva/Hospedagem *
                </label>
                <select 
                  onChange={(e) => {
                    const booking = bookings.find(b => b.id === e.target.value);
                    setSelectedBooking(booking);
                    console.log('📋 Reserva selecionada:', booking);
                  }}
                  required 
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="">Selecione uma reserva ativa</option>
                  {bookings.length === 0 ? (
                    <option value="" disabled>Nenhuma reserva ativa encontrada</option>
                  ) : (
                    bookings.map((booking) => (
                      <option key={booking.id} value={booking.id}>
                        Reserva #{booking.id.substring(0, 8)} - Quarto {booking.roomNumber || booking.room?.number || 'N/A'} - {booking.guestName || 'Hóspede'}
                      </option>
                    ))
                  )}
                </select>
                {selectedBooking && (
                  <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm">
                    <div className="font-medium text-blue-800">✅ Reserva selecionada:</div>
                    <div className="text-blue-700 mt-1">
                      <div>• Hotel ID: {selectedBooking.hotelId}</div>
                      <div>• Hóspede ID: {selectedBooking.guestId}</div>
                      <div>• Quarto: {selectedBooking.roomNumber || selectedBooking.room?.number || 'N/A'}</div>
                      <div>• Status: {selectedBooking.status}</div>
                    </div>
                  </div>
                )}
              </div>
              <div className="relative dropdown-container">
                <label className="block text-sm font-medium text-neutral-700 mb-2">Item do Menu</label>
                <div className="relative">
                  <input
                    type="text"
                    value={itemSearch}
                    onChange={(e) => handleItemSearch(e.target.value)}
                    onFocus={() => setShowItemDropdown(true)}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="Buscar item no menu..."
                  />
                  {showItemDropdown && (
                    <div className="absolute z-50 w-full mt-1 bg-white border border-neutral-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      {filteredMenuItems.length > 0 ? (
                        filteredMenuItems.map((item) => (
                          <div
                            key={item.id}
                            onMouseDown={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleItemSelect(item);
                            }}
                            className="px-4 py-3 hover:bg-neutral-50 cursor-pointer border-b border-neutral-100 last:border-b-0"
                          >
                            <div className="font-medium text-neutral-900">{item.name}</div>
                            <div className="text-sm text-neutral-500">{item.description}</div>
                            <div className="text-sm font-medium text-primary">R$ {(item.unitPrice || item.price || 0).toFixed(2)}</div>
                          </div>
                        ))
                      ) : (
                        <div className="px-4 py-3 text-neutral-500">Nenhum item encontrado</div>
                      )}
                    </div>
                  )}
                </div>
                {selectedItem && (
                  <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="text-sm font-medium text-green-800">✅ Item selecionado:</div>
                    <div className="text-sm text-green-700">{selectedItem.name} - R$ {(selectedItem.unitPrice || selectedItem.price || 0).toFixed(2)}</div>
                    <div className="text-xs text-green-600 mt-1">Preço e categoria preenchidos automaticamente</div>
                  </div>
                )}
                {/* Campo oculto para description se item selecionado */}
                {!selectedItem && (
                  <input type="hidden" name="description" value="Consumo manual" />
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">Quantidade</label>
                  <input
                    type="number"
                    name="quantity"
                    min="1"
                    required
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">Preço Unitário</label>
                  <input
                    type="number"
                    name="unitPrice"
                    step="0.01"
                    min="0"
                    required
                    value={selectedItem ? (selectedItem.unitPrice || selectedItem.price) : ''}
                    onChange={() => {}} // Empty handler for controlled component
                    readOnly={selectedItem}
                    className={`w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent ${selectedItem ? 'bg-neutral-50' : ''}`}
                    placeholder="0.00"
                  />
                  {selectedItem && (
                    <div className="text-xs text-neutral-500 mt-1">Preço automático do menu</div>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Categoria</label>
                <select 
                  name="categoryId" 
                  required 
                  value={selectedItem ? selectedItem.categoryId : ''}
                  onChange={() => {}} // Empty handler for controlled component
                  className={`w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent ${selectedItem ? 'bg-neutral-50' : ''}`}
                  disabled={selectedItem}
                >
                  <option value="">Selecione uma categoria</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                {selectedItem && (
                  <div className="text-xs text-neutral-500 mt-1">Categoria automática do menu</div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Observações (opcional)</label>
                <textarea
                  name="notes"
                  rows={3}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Observações adicionais sobre o consumo..."
                />
              </div>
              {selectedItem && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="text-sm font-medium text-blue-800 mb-2">Resumo do Consumo:</div>
                  <div className="text-sm text-blue-700">
                    <div>Item: {selectedItem.name}</div>
                    <div>Preço unitário: R$ {(selectedItem.unitPrice || selectedItem.price || 0).toFixed(2)}</div>
                    <div>Quantidade: <span id="quantity-display">1</span></div>
                    <div className="font-medium">Total: R$ <span id="total-display">{(selectedItem.unitPrice || selectedItem.price || 0).toFixed(2)}</span></div>
                  </div>
                </div>
              )}
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2 border border-neutral-300 rounded-lg hover:bg-neutral-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors"
                >
                  Adicionar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
