"use client";

import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/store/auth';
import { useRooms, useRoomTypes, Room, RoomType } from '@/hooks/useRooms';
import { useState, useEffect } from 'react';
import RoomModal from '@/components/modals/RoomModal';
import RoomTypeModal from '@/components/modals/RoomTypeModal';

export default function RoomsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'rooms' | 'room-types'>('rooms');
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    isActive: '',
  });

  // Estados para quartos
  const {
    rooms,
    loading: roomsLoading,
    error: roomsError,
    total: roomsTotal,
    currentPage: roomsCurrentPage,
    setCurrentPage: setRoomsCurrentPage,
    fetchRooms,
    createRoom,
    updateRoom,
    deleteRoom,
  } = useRooms(filters);

  // Estados para tipos de quartos
  const {
    roomTypes,
    loading: roomTypesLoading,
    error: roomTypesError,
    total: roomTypesTotal,
    currentPage: roomTypesCurrentPage,
    setCurrentPage: setRoomTypesCurrentPage,
    fetchRoomTypes,
    createRoomType,
    updateRoomType,
    deleteRoomType,
  } = useRoomTypes();

  // Estados dos modais
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [selectedRoomType, setSelectedRoomType] = useState<RoomType | null>(null);
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [roomTypeModalOpen, setRoomTypeModalOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    console.log('🔍 Usuário autenticado, carregando dados...');
    fetchRooms();
    fetchRoomTypes();
  }, [user, filters.search, filters.type, filters.isActive]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleSaveRoom = async (roomData: any) => {
    try {
      if (roomData.id) {
        await updateRoom(roomData.id, roomData);
        alert('Quarto atualizado com sucesso!');
      } else {
        await createRoom(roomData);
        alert('Quarto criado com sucesso!');
      }
    } catch (error) {
      console.error('Erro ao salvar quarto:', error);
      alert('Erro ao salvar quarto');
    }
  };

  const handleSaveRoomType = async (roomTypeData: any) => {
    try {
      if (roomTypeData.id) {
        await updateRoomType(roomTypeData.id, roomTypeData);
        alert('Tipo de quarto atualizado com sucesso!');
      } else {
        await createRoomType(roomTypeData);
        alert('Tipo de quarto criado com sucesso!');
      }
    } catch (error) {
      console.error('Erro ao salvar tipo de quarto:', error);
      alert('Erro ao salvar tipo de quarto');
    }
  };

  const handleDeleteRoom = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir este quarto?')) {
      try {
        await deleteRoom(id);
        alert('Quarto excluído com sucesso!');
      } catch (error) {
        console.error('Erro ao excluir quarto:', error);
        alert('Erro ao excluir quarto');
      }
    }
  };

  const handleDeleteRoomType = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir este tipo de quarto?')) {
      try {
        await deleteRoomType(id);
        alert('Tipo de quarto excluído com sucesso!');
      } catch (error) {
        console.error('Erro ao excluir tipo de quarto:', error);
        alert('Erro ao excluir tipo de quarto');
      }
    }
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  };

  const getStatusText = (isActive: boolean) => {
    return isActive ? 'Ativo' : 'Inativo';
  };

  if (roomsLoading || roomTypesLoading) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="py-20 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-neutral-600">Carregando quartos...</p>
          </div>
        </Layout>
      </ProtectedRoute>
    );
  }

  if (roomsError || roomTypesError) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="py-20 text-center">
            <div className="text-red-500 mb-4">
              <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-neutral-900 mb-2">Erro ao carregar dados</h3>
            <p className="text-neutral-600 mb-4">
              {roomsError || roomTypesError}
            </p>
            <button
              onClick={() => {
                fetchRooms();
                fetchRoomTypes();
              }}
              className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors"
            >
              Tentar novamente
            </button>
          </div>
        </Layout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <Layout>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-primary-dark mb-2">Gestão de Quartos</h1>
          <p className="text-neutral-600">Gerencie quartos e tipos de quartos do hotel</p>
        </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-neutral-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('rooms')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'rooms'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300'
              }`}
            >
              Quartos ({roomsTotal})
            </button>
            <button
              onClick={() => setActiveTab('room-types')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'room-types'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300'
              }`}
            >
              Tipos de Quartos ({roomTypesTotal})
            </button>
          </nav>
        </div>
      </div>

      {/* Tab: Quartos */}
      {activeTab === 'rooms' && (
        <>
          {/* Filtros */}
          <div className="bg-white rounded-xl p-6 mb-8 shadow-sm border border-neutral-100">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Buscar</label>
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  placeholder="Número do quarto..."
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Tipo</label>
                <select
                  value={filters.type}
                  onChange={(e) => handleFilterChange('type', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="">Todos os tipos</option>
                  {roomTypes.map((roomType) => (
                    <option key={roomType.id} value={roomType.name}>
                      {roomType.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Status</label>
                <select
                  value={filters.isActive}
                  onChange={(e) => handleFilterChange('isActive', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="">Todos</option>
                  <option value="true">Ativo</option>
                  <option value="false">Inativo</option>
                </select>
              </div>
              <div className="flex items-end">
                <button 
                  onClick={() => fetchRooms()}
                  className="w-full bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors"
                >
                  Filtrar
                </button>
              </div>
            </div>
          </div>

          {/* Botão de adicionar */}
          <div className="mb-6 flex justify-between items-center">
            <h2 className="text-xl font-semibold text-neutral-800">Lista de Quartos</h2>
            <button
              onClick={() => {
                setSelectedRoom(null);
                setRoomModalOpen(true);
              }}
              className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Novo Quarto
            </button>
          </div>

          {/* Tabela de Quartos */}
          <div className="bg-white rounded-xl shadow-sm border border-neutral-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-neutral-200">
                <thead className="bg-neutral-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      Número
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      Tipo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      Capacidade
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      Preço
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      Código da Chave
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-neutral-200">
                  {rooms.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-4 whitespace-nowrap text-center text-sm text-neutral-500">
                        Nenhum quarto encontrado.
                      </td>
                    </tr>
                  ) : (
                    rooms.map((room) => (
                      <tr key={room.id} className="hover:bg-neutral-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-neutral-900">{room.number}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-neutral-900">{room.type}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-neutral-900">{room.capacity} pessoas</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-neutral-900">R$ {room.price.toFixed(2)}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-mono text-blue-600 font-bold">
                            {room.keyCode || `KEY-${room.number}-2024`}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(room.isActive)}`}>
                            {getStatusText(room.isActive)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => {
                                setSelectedRoom(room);
                                setRoomModalOpen(true);
                              }}
                              className="text-blue-600 hover:text-blue-800"
                              title="Editar quarto"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleDeleteRoom(room.id)}
                              className="text-red-600 hover:text-red-800"
                              title="Excluir quarto"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Paginação */}
            {roomsTotal > rooms.length && (
              <div className="px-6 py-4 border-t border-neutral-200 bg-neutral-50 flex justify-between items-center">
                <button
                  onClick={() => setRoomsCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={roomsCurrentPage === 1}
                  className="px-4 py-2 text-sm font-medium text-neutral-700 bg-white border border-neutral-300 rounded-lg hover:bg-neutral-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Anterior
                </button>
                <span className="text-sm text-neutral-700">Página {roomsCurrentPage} de {Math.ceil(roomsTotal / 10)}</span>
                <button
                  onClick={() => setRoomsCurrentPage(prev => prev + 1)}
                  disabled={roomsCurrentPage * 10 >= roomsTotal}
                  className="px-4 py-2 text-sm font-medium text-neutral-700 bg-white border border-neutral-300 rounded-lg hover:bg-neutral-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Próxima
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* Tab: Tipos de Quartos */}
      {activeTab === 'room-types' && (
        <>
          {/* Botão de adicionar */}
          <div className="mb-6 flex justify-between items-center">
            <h2 className="text-xl font-semibold text-neutral-800">Tipos de Quartos</h2>
            <button
              onClick={() => {
                setSelectedRoomType(null);
                setRoomTypeModalOpen(true);
              }}
              className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Novo Tipo
            </button>
          </div>

          {/* Tabela de Tipos de Quartos */}
          <div className="bg-white rounded-xl shadow-sm border border-neutral-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-neutral-200">
                <thead className="bg-neutral-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      Nome
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      Capacidade Base
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      Preço Base
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      Comodidades
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      Serviços
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-neutral-200">
                  {roomTypes.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-4 whitespace-nowrap text-center text-sm text-neutral-500">
                        Nenhum tipo de quarto encontrado.
                      </td>
                    </tr>
                  ) : (
                    roomTypes.map((roomType) => (
                      <tr key={roomType.id} className="hover:bg-neutral-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-neutral-900">{roomType.name}</div>
                          <div className="text-sm text-neutral-500">{roomType.description}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-neutral-900">{roomType.baseCapacity} pessoas</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-neutral-900">R$ {roomType.basePrice.toFixed(2)}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-wrap gap-1">
                            {roomType.amenities.slice(0, 3).map((amenity, index) => (
                              <span key={index} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                                {amenity}
                              </span>
                            ))}
                            {roomType.amenities.length > 3 && (
                              <span className="text-xs text-neutral-500">+{roomType.amenities.length - 3}</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-wrap gap-1">
                            {roomType.services.slice(0, 3).map((service, index) => (
                              <span key={index} className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">
                                {service}
                              </span>
                            ))}
                            {roomType.services.length > 3 && (
                              <span className="text-xs text-neutral-500">+{roomType.services.length - 3}</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(roomType.isActive)}`}>
                            {getStatusText(roomType.isActive)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => {
                                setSelectedRoomType(roomType);
                                setRoomTypeModalOpen(true);
                              }}
                              className="text-blue-600 hover:text-blue-800"
                              title="Editar tipo de quarto"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleDeleteRoomType(roomType.id)}
                              className="text-red-600 hover:text-red-800"
                              title="Excluir tipo de quarto"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Paginação */}
            {roomTypesTotal > roomTypes.length && (
              <div className="px-6 py-4 border-t border-neutral-200 bg-neutral-50 flex justify-between items-center">
                <button
                  onClick={() => setRoomTypesCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={roomTypesCurrentPage === 1}
                  className="px-4 py-2 text-sm font-medium text-neutral-700 bg-white border border-neutral-300 rounded-lg hover:bg-neutral-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Anterior
                </button>
                <span className="text-sm text-neutral-700">Página {roomTypesCurrentPage} de {Math.ceil(roomTypesTotal / 10)}</span>
                <button
                  onClick={() => setRoomTypesCurrentPage(prev => prev + 1)}
                  disabled={roomTypesCurrentPage * 10 >= roomTypesTotal}
                  className="px-4 py-2 text-sm font-medium text-neutral-700 bg-white border border-neutral-300 rounded-lg hover:bg-neutral-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Próxima
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* Modais */}
      <RoomModal
        room={selectedRoom}
        roomTypes={roomTypes}
        isOpen={roomModalOpen}
        onClose={() => {
          setRoomModalOpen(false);
          setSelectedRoom(null);
        }}
        onSave={handleSaveRoom}
      />

      <RoomTypeModal
        roomType={selectedRoomType}
        isOpen={roomTypeModalOpen}
        onClose={() => {
          setRoomTypeModalOpen(false);
          setSelectedRoomType(null);
        }}
        onSave={handleSaveRoomType}
      />
      </Layout>
    </ProtectedRoute>
  );
}
