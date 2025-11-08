"use client";
import Layout from '@/components/Layout';
import { useAuth } from '@/store/auth';
import { useBooking } from '@/hooks/useBookings';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';

export default function BookingDetailsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();
  const bookingId = params?.id as string;
  
  const { booking, loading, error, refetch } = useBooking(bookingId);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'checked_in': return 'bg-blue-100 text-blue-800';
      case 'checked_out': return 'bg-gray-100 text-gray-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Pendente';
      case 'confirmed': return 'Confirmada';
      case 'checked_in': return 'Check-in realizado';
      case 'checked_out': return 'Check-out realizado';
      case 'cancelled': return 'Cancelada';
      default: return status;
    }
  };

  if (loading) {
    return <Layout><div className="py-20 text-center text-neutral-400">Carregando...</div></Layout>;
  }
  
  if (error || !booking) {
    return <Layout><div className="py-20 text-center text-red-400">{error || 'Erro ao carregar reserva.'}</div></Layout>;
  }

  return (
    <Layout>
      <button 
        className="mb-8 text-primary font-bold hover:underline focus:outline-none focus:ring-2 focus:ring-primary-dark px-4 py-2 rounded transition bg-primary/5" 
        onClick={() => router.back()}
      >
        &larr; Voltar
      </button>
      
      <div className="flex justify-between items-start mb-6">
        <h2 className="text-2xl font-extrabold text-primary-dark tracking-tight">Detalhes da Reserva</h2>
        <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(booking.status)}`}>
          {getStatusText(booking.status)}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-10">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-neutral-100">
          <h3 className="font-semibold text-neutral-700 mb-4 text-lg">Informações do Hóspede</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-neutral-600">Nome:</span>
              <span className="font-medium">{booking.guest?.name || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">E-mail:</span>
              <span className="font-medium">{booking.guest?.email || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">Telefone:</span>
              <span className="font-medium">{booking.guest?.phone || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">Documento:</span>
              <span className="font-medium">{booking.guest?.document || '-'}</span>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-sm border border-neutral-100">
          <h3 className="font-semibold text-neutral-700 mb-4 text-lg">Detalhes da Reserva</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-neutral-600">Quarto:</span>
              <span className="font-medium">{booking.roomNumber || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">Check-in:</span>
              <span className="font-medium">{new Date(booking.checkInDate).toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">Check-out:</span>
              <span className="font-medium">{new Date(booking.checkOutDate).toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">Valor Total:</span>
              <span className="font-medium text-lg text-primary">R$ {booking.totalAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">Criada em:</span>
              <span className="font-medium">{new Date(booking.createdAt).toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-10">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-neutral-100">
          <h3 className="font-semibold text-neutral-700 mb-4 text-lg">Consumos</h3>
          {booking.consumptions?.length ? (
            <div className="space-y-3">
              {booking.consumptions.map((consumption: any) => (
                <div key={consumption.id} className="flex justify-between items-center py-2 border-b border-neutral-100 last:border-b-0">
                  <div>
                    <span className="font-medium">{consumption.description}</span>
                    <div className="text-sm text-neutral-500">Qtd: {consumption.quantity} x R$ {consumption.unitPrice.toFixed(2)}</div>
                  </div>
                  <span className="font-medium text-primary">R$ {consumption.total.toFixed(2)}</span>
                </div>
              ))}
              <div className="pt-3 border-t border-neutral-200">
                <div className="flex justify-between font-semibold">
                  <span>Total Consumos:</span>
                  <span className="text-primary">
                    R$ {booking.consumptions.reduce((sum: number, c: any) => sum + c.total, 0).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-neutral-400 text-center py-8">Nenhum consumo registrado</div>
          )}
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-sm border border-neutral-100">
          <h3 className="font-semibold text-neutral-700 mb-4 text-lg">Pagamentos</h3>
          {booking.payments?.length ? (
            <div className="space-y-3">
              {booking.payments.map((payment: any) => (
                <div key={payment.id} className="flex justify-between items-center py-2 border-b border-neutral-100 last:border-b-0">
                  <div>
                    <span className="font-medium">{payment.method}</span>
                    <div className="text-sm text-neutral-500">
                      {new Date(payment.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-medium text-primary">R$ {payment.amount.toFixed(2)}</span>
                    <div className={`text-xs px-2 py-1 rounded-full ${
                      payment.status === 'completed' ? 'bg-green-100 text-green-800' :
                      payment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      payment.status === 'failed' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {payment.status}
                    </div>
                  </div>
                </div>
              ))}
              <div className="pt-3 border-t border-neutral-200">
                <div className="flex justify-between font-semibold">
                  <span>Total Pago:</span>
                  <span className="text-primary">
                    R$ {booking.payments.reduce((sum: number, p: any) => sum + p.amount, 0).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-neutral-400 text-center py-8">Nenhum pagamento registrado</div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-neutral-100">
        <h3 className="font-semibold text-neutral-700 mb-4 text-lg">Ações</h3>
        <div className="flex space-x-4">
          {booking.status === 'confirmed' && (
            <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
              Fazer Check-in
            </button>
          )}
          {booking.status === 'checked_in' && (
            <button className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors">
              Fazer Check-out
            </button>
          )}
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
            Editar Reserva
          </button>
          <button className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors">
            Cancelar Reserva
          </button>
        </div>
      </div>
    </Layout>
  );
}
