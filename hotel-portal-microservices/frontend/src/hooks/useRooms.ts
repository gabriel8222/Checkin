import { useState, useEffect } from 'react';
import api from '@/services/api';

export interface Room {
  id: string;
  hotelId: string;
  roomTypeId?: string;
  number: string;
  type: string;
  capacity: number;
  price: number;
  description?: string;
  amenities: string[];
  keyCode?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  hotel?: {
    id: string;
    name: string;
  };
  roomType?: {
    id: string;
    name: string;
    baseCapacity: number;
    basePrice: number;
  };
}

export interface RoomType {
  id: string;
  name: string;
  description: string;
  baseCapacity: number;
  basePrice: number;
  amenities: string[];
  services: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RoomsResponse {
  rooms: Room[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface RoomTypesResponse {
  roomTypes: RoomType[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const useRooms = (filters: any = {}) => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchRooms = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔍 Buscando quartos...', { page: currentPage, limit: 10, filters });
      const response = await api.get('/rooms', {
        params: {
          page: currentPage,
          limit: 10,
          ...filters,
        },
      });

      console.log('✅ Quartos carregados:', response.data);
      setRooms(response.data.rooms || []);
      setTotal(response.data.pagination?.total || 0);
    } catch (err: any) {
      console.error('❌ Erro ao buscar quartos:', err);
      setError(err.response?.data?.message || 'Erro ao carregar quartos');
      // Se for erro 401, não definir erro para evitar loop
      if (err.response?.status !== 401) {
        setError(err.response?.data?.message || 'Erro ao carregar quartos');
      }
    } finally {
      setLoading(false);
    }
  };

  const createRoom = async (roomData: Partial<Room>) => {
    try {
      const response = await api.post('/rooms', roomData);
      setRooms(prev => [response.data, ...prev]);
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao criar quarto');
      throw err;
    }
  };

  const updateRoom = async (id: string, roomData: Partial<Room>) => {
    try {
      const response = await api.patch(`/rooms/${id}`, roomData);
      setRooms(prev => prev.map(room => room.id === id ? response.data : room));
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao atualizar quarto');
      throw err;
    }
  };

  const deleteRoom = async (id: string) => {
    try {
      await api.delete(`/rooms/${id}`);
      setRooms(prev => prev.filter(room => room.id !== id));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao excluir quarto');
      throw err;
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [currentPage, JSON.stringify(filters)]);

  return {
    rooms,
    loading,
    error,
    total,
    currentPage,
    setCurrentPage,
    fetchRooms,
    createRoom,
    updateRoom,
    deleteRoom,
  };
};

export const useRoomTypes = (filters: any = {}) => {
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchRoomTypes = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔍 Buscando tipos de quartos...', { page: currentPage, limit: 10, filters });
      const response = await api.get('/room-types', {
        params: {
          page: currentPage,
          limit: 10,
          ...filters,
        },
      });

      console.log('✅ Tipos de quartos carregados:', response.data);
      setRoomTypes(response.data.roomTypes || []);
      setTotal(response.data.pagination?.total || 0);
    } catch (err: any) {
      console.error('❌ Erro ao buscar tipos de quartos:', err);
      // Se for erro 401, não definir erro para evitar loop
      if (err.response?.status !== 401) {
        setError(err.response?.data?.message || 'Erro ao carregar tipos de quartos');
      }
    } finally {
      setLoading(false);
    }
  };

  const createRoomType = async (roomTypeData: Partial<RoomType>) => {
    try {
      const response = await api.post('/room-types', roomTypeData);
      setRoomTypes(prev => [response.data, ...prev]);
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao criar tipo de quarto');
      throw err;
    }
  };

  const updateRoomType = async (id: string, roomTypeData: Partial<RoomType>) => {
    try {
      const response = await api.patch(`/room-types/${id}`, roomTypeData);
      setRoomTypes(prev => prev.map(roomType => roomType.id === id ? response.data : roomType));
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao atualizar tipo de quarto');
      throw err;
    }
  };

  const deleteRoomType = async (id: string) => {
    try {
      await api.delete(`/room-types/${id}`);
      setRoomTypes(prev => prev.filter(roomType => roomType.id !== id));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao excluir tipo de quarto');
      throw err;
    }
  };

  useEffect(() => {
    fetchRoomTypes();
  }, [currentPage, JSON.stringify(filters)]);

  return {
    roomTypes,
    loading,
    error,
    total,
    currentPage,
    setCurrentPage,
    fetchRoomTypes,
    createRoomType,
    updateRoomType,
    deleteRoomType,
  };
};
