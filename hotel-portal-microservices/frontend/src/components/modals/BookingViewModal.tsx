"use client";

import { useState } from 'react';
import { Booking } from '@/hooks/useBookings';

interface BookingViewModalProps {
  booking: Booking | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function BookingViewModal({ booking, isOpen, onClose }: BookingViewModalProps) {
  if (!isOpen || !booking) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'checked-in': return 'bg-blue-100 text-blue-800';
      case 'checked-out': return 'bg-gray-100 text-gray-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Pendente';
      case 'confirmed': return 'Confirmada';
      case 'checked-in': return 'Check-in realizado';
      case 'checked-out': return 'Check-out realizado';
      case 'cancelled': return 'Cancelada';
      default: return status;
    }
  };

  const getApprovalStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getApprovalStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Pendente';
      case 'approved': return 'Aprovada';
      case 'rejected': return 'Rejeitada';
      default: return status;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Detalhes da Reserva</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Informações da Reserva */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Informações da Reserva</h3>
              <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">ID:</span>
                  <span className="font-medium">{booking.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(booking.status)}`}>
                    {getStatusText(booking.status)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Aprovação:</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getApprovalStatusColor(booking.approvalStatus || 'pending')}`}>
                    {getApprovalStatusText(booking.approvalStatus || 'pending')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Check-in:</span>
                  <span className="font-medium">{new Date(booking.checkIn).toLocaleDateString('pt-BR')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Check-out:</span>
                  <span className="font-medium">{new Date(booking.checkOut).toLocaleDateString('pt-BR')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Valor Total:</span>
                  <span className="font-bold text-green-600">R$ {booking.totalAmount.toFixed(2)}</span>
                </div>
                {booking.keyCode && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Código da Chave:</span>
                    <span className="font-mono font-bold text-blue-600">{booking.keyCode}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Informações do Hóspede */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Informações do Hóspede</h3>
              <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Nome:</span>
                  <span className="font-medium">{booking.guest?.name || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Email:</span>
                  <span className="font-medium">{booking.guest?.email || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Telefone:</span>
                  <span className="font-medium">{booking.guest?.phone || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Documento:</span>
                  <span className="font-medium">{booking.guest?.document || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Adultos:</span>
                  <span className="font-medium">{booking.adults}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Crianças:</span>
                  <span className="font-medium">{booking.children}</span>
                </div>
              </div>
            </div>

            {/* Informações do Quarto */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Informações do Quarto</h3>
              <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Número:</span>
                  <span className="font-medium">{booking.room?.number || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tipo:</span>
                  <span className="font-medium">{booking.room?.type || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Capacidade:</span>
                  <span className="font-medium">{booking.room?.capacity || 'N/A'} pessoas</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Preço:</span>
                  <span className="font-medium">R$ {booking.room?.price?.toFixed(2) || '0.00'}</span>
                </div>
                {booking.room?.amenities && booking.room.amenities.length > 0 && (
                  <div>
                    <span className="text-gray-600">Comodidades:</span>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {booking.room.amenities.map((amenity, index) => (
                        <span key={index} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Informações do Hotel */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Informações do Hotel</h3>
              <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Nome:</span>
                  <span className="font-medium">{booking.hotel?.name || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Endereço:</span>
                  <span className="font-medium">{booking.hotel?.address || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Cidade:</span>
                  <span className="font-medium">{booking.hotel?.city || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Estado:</span>
                  <span className="font-medium">{booking.hotel?.state || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Telefone:</span>
                  <span className="font-medium">{booking.hotel?.phone || 'N/A'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Observações */}
          {booking.notes && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Observações</h3>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-700">{booking.notes}</p>
              </div>
            </div>
          )}

          {/* Botões de Ação */}
          <div className="mt-6 flex justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
