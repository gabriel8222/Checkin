import { useState, useEffect } from 'react';
import { bookingsService } from '@/services';

export interface Booking {
  id: string;
  hotelId: string;
  roomId: string;
  guestId: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  status: string;
  totalAmount: number;
  currency: string;
  notes?: string;
  idempotencyKey?: string;
  createdAt: string;
  updatedAt: string;
  hotel?: {
    id: string;
    name: string;
    cnpj: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    phone: string;
    email: string;
  };
  room?: {
    id: string;
    number: string;
    type: string;
    capacity: number;
    price: number;
    description?: string;
    amenities: string[];
  };
  guest?: {
    id: string;
    name: string;
    email?: string;
    phone?: string;
    document?: string;
    birthDate?: string;
    nationality?: string;
    address?: string;
    city?: string;
    state?: string;
    zipCode?: string;
  };
  consumptions?: any[];
  payments?: any[];
  fnrhs?: any[];
}

export interface Consumption {
  id: string;
  description: string;
  amount: number;
  quantity: number;
  total: number;
  createdAt: string;
}

export interface Payment {
  id: string;
  amount: number;
  method: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  createdAt: string;
}

export interface BookingFilters {
  status?: string;
  guestName?: string;
  roomNumber?: string;
  checkInDate?: string;
  checkOutDate?: string;
  page?: number;
  limit?: number;
}

export const useBookings = (filters?: BookingFilters) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchBookings = async (newFilters?: BookingFilters) => {
    try {
      setLoading(true);
      setError(null);
      
      const params = {
        page: currentPage,
        limit: 10,
        ...filters,
        ...newFilters,
      };
      
      const response = await bookingsService.getBookings(params);
      // O backend retorna um array direto de bookings, não um objeto com hospedagens
      setBookings(Array.isArray(response) ? response : []);
      setTotal(Array.isArray(response) ? response.length : 0);
      
      if (newFilters?.page) {
        setCurrentPage(newFilters.page);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao carregar reservas');
      console.error('Error fetching bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  const createBooking = async (bookingData: Partial<Booking>) => {
    try {
      setLoading(true);
      const response = await bookingsService.createBooking(bookingData);
      await fetchBookings(); // Refresh list
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao criar reserva');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateBooking = async (id: string, bookingData: Partial<Booking>) => {
    try {
      setLoading(true);
      const response = await bookingsService.updateBooking(id, bookingData);
      await fetchBookings(); // Refresh list
      return response;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao atualizar reserva');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteBooking = async (id: string) => {
    try {
      setLoading(true);
      await bookingsService.deleteBooking(id);
      await fetchBookings(); // Refresh list
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao excluir reserva');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const checkIn = async (id: string, checkInData: any) => {
    try {
      setLoading(true);
      const response = await bookingsService.checkIn(id, checkInData);
      await fetchBookings(); // Refresh list
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao fazer check-in');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const checkOut = async (id: string, checkOutData: any) => {
    try {
      setLoading(true);
      const response = await bookingsService.checkOut(id, checkOutData);
      await fetchBookings(); // Refresh list
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao fazer check-out');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getAvailability = async (params: any) => {
    try {
      const response = await bookingsService.getAvailability(params);
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao verificar disponibilidade');
      throw err;
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [currentPage]);

  return {
    bookings,
    loading,
    error,
    total,
    currentPage,
    setCurrentPage,
    fetchBookings,
    createBooking,
    updateBooking,
    deleteBooking,
    checkIn,
    checkOut,
    getAvailability,
  };
};

export const useBooking = (id: string) => {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBooking = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      setError(null);
      const response = await bookingsService.getBooking(id);
      setBooking(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao carregar reserva');
      console.error('Error fetching booking:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooking();
  }, [id]);

  return {
    booking,
    loading,
    error,
    refetch: fetchBooking,
  };
};
