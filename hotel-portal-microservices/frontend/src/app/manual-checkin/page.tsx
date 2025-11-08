'use client';

import Layout from '@/components/Layout';
import { useAuth } from '@/store/auth';
import { useState, useEffect } from 'react';
import { useToast } from '@/store/notifications';
import QRCodeScanner from '@/components/checkin/QRCodeScanner';
import FaceRecognition from '@/components/checkin/FaceRecognition';
import { bookingService } from '@/services/bookingService';
import { cardPrintingService } from '@/services/cardPrintingService';
import { 
  QrCode, 
  Camera, 
  User, 
  CheckCircle, 
  CreditCard, 
  Receipt,
  AlertTriangle,
  Clock,
  MapPin,
  Calendar,
  Phone,
  Mail
} from 'lucide-react';

interface BookingData {
  id: string;
  guestId: string;
  guestName: string;
  guestCpf: string;
  guestEmail: string;
  guestPhone: string;
  roomNumber: string;
  roomType: string;
  checkInDate: string;
  checkOutDate: string;
  status: 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled';
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  faceId?: string;
  createdAt: string;
  updatedAt: string;
}

type ProcessStep = 'scan' | 'face_recognition' | 'processing' | 'complete';
type ProcessType = 'checkin' | 'checkout';

export default function ManualCheckinPage() {
  const { user } = useAuth();
  const toast = useToast();
  
  // Estados principais
  const [processType, setProcessType] = useState<ProcessType>('checkin');
  const [currentStep, setCurrentStep] = useState<ProcessStep>('scan');
  const [booking, setBooking] = useState<BookingData | null>(null);
  const [qrData, setQrData] = useState<any>(null);
  const [faceId, setFaceId] = useState<string | null>(null);
  
  // Estados dos modais
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [showFaceRecognition, setShowFaceRecognition] = useState(false);
  
  // Estados de loading
  const [loading, setLoading] = useState(false);
  const [printing, setPrinting] = useState(false);

  // Reset do processo
  const resetProcess = () => {
    setCurrentStep('scan');
    setBooking(null);
    setQrData(null);
    setFaceId(null);
    setShowQRScanner(false);
    setShowFaceRecognition(false);
  };

  // Iniciar processo de check-in
  const handleStartCheckin = () => {
    setProcessType('checkin');
    setShowQRScanner(true);
    setCurrentStep('scan');
  };

  // Iniciar processo de check-out
  const handleStartCheckout = () => {
    setProcessType('checkout');
    setShowQRScanner(true);
    setCurrentStep('scan');
  };

  // Processar QR Code escaneado
  const handleQRSuccess = async (data: any) => {
    try {
      setLoading(true);
      setQrData(data);
      setShowQRScanner(false);

      // Buscar dados da reserva
      const result = await bookingService.getBookingById(data.bookingId);
      
      if (!result.success || !result.booking) {
        toast.error('Erro ao buscar reserva', result.message || 'Reserva não encontrada');
        resetProcess();
        return;
      }

      const bookingData = result.booking;
      setBooking(bookingData);

      // Validar elegibilidade
      const validation = processType === 'checkin' 
        ? bookingService.validateCheckinEligibility(bookingData)
        : bookingService.validateCheckoutEligibility(bookingData);

      if (!validation.valid) {
        toast.error('Reserva inválida', validation.message);
        resetProcess();
        return;
      }

      // Prosseguir para reconhecimento facial
      setCurrentStep('face_recognition');
      setShowFaceRecognition(true);

    } catch (error: any) {
      console.error('Erro ao processar QR Code:', error);
      toast.error('Erro ao processar QR Code', error.message);
      resetProcess();
    } finally {
      setLoading(false);
    }
  };

  // Processar reconhecimento facial
  const handleFaceSuccess = async (detectedFaceId: string) => {
    try {
      setLoading(true);
      setFaceId(detectedFaceId);
      setShowFaceRecognition(false);
      setCurrentStep('processing');

      if (!booking) {
        toast.error('Erro', 'Dados da reserva não encontrados');
        resetProcess();
        return;
      }

      // Para checkout, verificar se a face corresponde
      if (processType === 'checkout' && booking.faceId) {
        // A verificação já foi feita no componente FaceRecognition
        // Prosseguir com checkout
      }

      // Realizar check-in ou check-out
      if (processType === 'checkin') {
        await performCheckin(detectedFaceId);
      } else {
        await performCheckout(detectedFaceId);
      }

      setCurrentStep('complete');

    } catch (error: any) {
      console.error('Erro no reconhecimento facial:', error);
      toast.error('Erro no reconhecimento facial', error.message);
      resetProcess();
    } finally {
      setLoading(false);
    }
  };

  // Realizar check-in
  const performCheckin = async (detectedFaceId: string) => {
    try {
      setPrinting(true);

      // Atualizar reserva no sistema
      const result = await bookingService.performCheckin(booking!.id, {
        faceId: detectedFaceId,
        checkedInAt: new Date().toISOString()
      });

      if (!result.success) {
        throw new Error(result.message);
      }

      // Imprimir cartão de hospedagem
      const printResult = await cardPrintingService.printGuestCard({
        id: booking!.guestId,
        name: booking!.guestName,
        cpf: booking!.guestCpf,
        roomNumber: booking!.roomNumber,
        checkInDate: booking!.checkInDate,
        checkOutDate: booking!.checkOutDate,
        bookingId: booking!.id
      });

      if (!printResult.success) {
        toast.warning('Check-in realizado', 'Mas houve erro na impressão do cartão');
      } else {
        toast.success('Check-in realizado!', 'Cartão de hospedagem impresso com sucesso');
      }

      // Atualizar dados da reserva
      setBooking(prev => prev ? { ...prev, status: 'checked_in', faceId: detectedFaceId } : null);

    } catch (error: any) {
      throw error;
    } finally {
      setPrinting(false);
    }
  };

  // Realizar check-out
  const performCheckout = async (detectedFaceId: string) => {
    try {
      setPrinting(true);

      // Calcular consumo total (simulado)
      const consumption = Math.random() * 200; // Simular consumo
      const finalAmount = booking!.totalAmount + consumption;

      // Atualizar reserva no sistema
      const result = await bookingService.performCheckout(booking!.id, {
        faceId: detectedFaceId,
        checkedOutAt: new Date().toISOString(),
        totalConsumption: consumption,
        finalAmount: finalAmount
      });

      if (!result.success) {
        throw new Error(result.message);
      }

      // Imprimir recibo de check-out
      const printResult = await cardPrintingService.printCheckoutReceipt(
        {
          id: booking!.guestId,
          name: booking!.guestName,
          cpf: booking!.guestCpf,
          roomNumber: booking!.roomNumber,
          checkInDate: booking!.checkInDate,
          checkOutDate: booking!.checkOutDate,
          bookingId: booking!.id
        },
        {
          totalAmount: booking!.totalAmount,
          paidAmount: booking!.paidAmount,
          pendingAmount: booking!.pendingAmount,
          consumption: consumption,
          finalAmount: finalAmount,
          items: [
            { description: 'Hospedagem', amount: booking!.totalAmount },
            { description: 'Consumo adicional', amount: consumption }
          ]
        }
      );

      if (!printResult.success) {
        toast.warning('Check-out realizado', 'Mas houve erro na impressão do recibo');
      } else {
        toast.success('Check-out realizado!', 'Recibo impresso com sucesso');
      }

      // Atualizar dados da reserva
      setBooking(prev => prev ? { ...prev, status: 'checked_out' } : null);

    } catch (error: any) {
      throw error;
    } finally {
      setPrinting(false);
    }
  };

  // Tratar erros
  const handleError = (error: string) => {
    toast.error('Erro', error);
    resetProcess();
  };

  // Formatar data
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Formatar valor
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Check-in Manual
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Sistema de entrada e saída de hóspedes com reconhecimento facial
        </p>
      </div>

      {/* Botões de Ação */}
      {!booking && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <button
            onClick={handleStartCheckin}
            className="p-6 bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-800 hover:shadow-xl transition-all group"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg group-hover:bg-green-200 dark:group-hover:bg-green-900/50 transition-colors">
                <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              <div className="text-left">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Check-in
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Entrada do hóspede com impressão do cartão
                </p>
              </div>
            </div>
          </button>

          <button
            onClick={handleStartCheckout}
            className="p-6 bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-800 hover:shadow-xl transition-all group"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg group-hover:bg-blue-200 dark:group-hover:bg-blue-900/50 transition-colors">
                <Receipt className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="text-left">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Check-out
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Saída do hóspede com impressão do recibo
                </p>
              </div>
            </div>
          </button>
        </div>
      )}

      {/* Status do Processo */}
      {booking && (
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-800 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              {processType === 'checkin' ? 'Processo de Check-in' : 'Processo de Check-out'}
            </h2>
            <button
              onClick={resetProcess}
              className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Novo Processo
            </button>
          </div>

          {/* Steps */}
          <div className="flex items-center gap-4 mb-6">
            {[
              { key: 'scan', label: 'QR Code', icon: QrCode },
              { key: 'face_recognition', label: 'Reconhecimento', icon: Camera },
              { key: 'processing', label: 'Processando', icon: CreditCard },
              { key: 'complete', label: 'Concluído', icon: CheckCircle }
            ].map((step, index) => {
              const Icon = step.icon;
              const isActive = currentStep === step.key;
              const isCompleted = ['scan', 'face_recognition', 'processing', 'complete'].indexOf(currentStep) > index;
              
              return (
                <div key={step.key} className="flex items-center">
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors ${
                    isActive 
                      ? 'border-blue-500 bg-blue-500 text-white' 
                      : isCompleted 
                        ? 'border-green-500 bg-green-500 text-white'
                        : 'border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className={`ml-2 text-sm font-medium ${
                    isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-400'
                  }`}>
                    {step.label}
                  </span>
                  {index < 3 && (
                    <div className={`w-8 h-0.5 mx-4 ${
                      isCompleted ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-700'
                    }`} />
                  )}
                </div>
              );
            })}
          </div>

          {/* Loading */}
          {(loading || printing) && (
            <div className="flex items-center justify-center py-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mr-3"></div>
              <span className="text-gray-600 dark:text-gray-400">
                {printing ? 'Imprimindo...' : 'Processando...'}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Dados da Reserva */}
      {booking && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Informações do Hóspede */}
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-800 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-blue-600" />
              Informações do Hóspede
            </h3>
            
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Nome</label>
                <p className="text-gray-900 dark:text-white font-medium">{booking.guestName}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-600 dark:text-gray-400">CPF</label>
                <p className="text-gray-900 dark:text-white">{booking.guestCpf}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Email</label>
                <p className="text-gray-900 dark:text-white">{booking.guestEmail}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Telefone</label>
                <p className="text-gray-900 dark:text-white">{booking.guestPhone}</p>
              </div>
            </div>
          </div>

          {/* Informações da Reserva */}
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-800 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-green-600" />
              Informações da Reserva
            </h3>
            
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Quarto</label>
                <p className="text-gray-900 dark:text-white font-medium flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  {booking.roomNumber} - {booking.roomType}
                </p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Check-in</label>
                <p className="text-gray-900 dark:text-white">{formatDate(booking.checkInDate)}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Check-out</label>
                <p className="text-gray-900 dark:text-white">{formatDate(booking.checkOutDate)}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Status</label>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  booking.status === 'confirmed' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' :
                  booking.status === 'checked_in' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                  booking.status === 'checked_out' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                  'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                }`}>
                  {booking.status === 'confirmed' ? 'Confirmada' :
                   booking.status === 'checked_in' ? 'Check-in Realizado' :
                   booking.status === 'checked_out' ? 'Check-out Realizado' : 'Cancelada'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modais */}
      <QRCodeScanner
        isOpen={showQRScanner}
        onClose={() => setShowQRScanner(false)}
        onSuccess={handleQRSuccess}
        onError={handleError}
        title={`Escanear QR Code - ${processType === 'checkin' ? 'Check-in' : 'Check-out'}`}
        description="Use o QR Code gerado pelo aplicativo móvel do hóspede"
      />

      <FaceRecognition
        isOpen={showFaceRecognition}
        onClose={() => setShowFaceRecognition(false)}
        onSuccess={handleFaceSuccess}
        onError={handleError}
        guestName={booking?.guestName}
        existingFaceId={booking?.faceId}
        mode={processType}
      />
    </Layout>
  );
}






