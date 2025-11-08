'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera, X, AlertCircle, CheckCircle } from 'lucide-react';

interface QRCodeScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (data: any) => void;
  onError: (error: string) => void;
  title?: string;
  description?: string;
}

export default function QRCodeScanner({
  isOpen,
  onClose,
  onSuccess,
  onError,
  title = 'Escanear QR Code',
  description = 'Posicione o QR Code do hóspede na área de leitura'
}: QRCodeScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'scanning' | 'success' | 'error'>('idle');
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (isOpen) {
      startScanner();
    } else {
      stopScanner();
    }

    return () => {
      stopScanner();
    };
  }, [isOpen]);

  const startScanner = async () => {
    try {
      setStatus('scanning');
      setError(null);
      setIsScanning(true);

      // Solicitar acesso à câmera
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment', // Câmera traseira
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

    } catch (err: any) {
      console.error('Erro ao acessar câmera:', err);
      setError('Não foi possível acessar a câmera. Verifique as permissões.');
      setStatus('error');
      onError('Erro ao acessar câmera');
    }
  };

  const stopScanner = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsScanning(false);
    setStatus('idle');
  };

  const handleClose = () => {
    stopScanner();
    onClose();
  };

  const handleManualInput = () => {
    const bookingId = prompt('Digite o ID da reserva:');
    if (bookingId) {
      const mockData = {
        bookingId: bookingId,
        guestId: 'guest-' + bookingId,
        timestamp: Date.now(),
        type: 'checkin'
      };
      setStatus('success');
      setTimeout(() => {
        onSuccess(mockData);
      }, 1000);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-2xl mx-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              {title}
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {description}
            </p>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </div>

        {/* Scanner Area */}
        <div className="relative">
          <div
            id="qr-scanner-container"
            className="relative w-full h-64 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden"
          >
            {status === 'scanning' && (
              <>
                <video
                  ref={videoRef}
                  className="w-full h-full object-cover"
                  autoPlay
                  muted
                  playsInline
                />
                
                {/* Overlay com área de foco */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-48 h-48 border-2 border-blue-500 border-dashed rounded-lg bg-blue-500 bg-opacity-10 flex items-center justify-center">
                    <Camera className="w-12 h-12 text-blue-500" />
                  </div>
                </div>

                {/* Instruções */}
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-70 text-white px-4 py-2 rounded-full text-sm">
                  Posicione o QR Code na área azul
                </div>
              </>
            )}

            {status === 'error' && (
              <div className="flex flex-col items-center justify-center h-full text-red-500">
                <AlertCircle className="w-16 h-16 mb-4" />
                <p className="text-lg font-medium mb-2">Erro ao acessar câmera</p>
                <p className="text-sm text-center text-gray-600 dark:text-gray-400">
                  {error}
                </p>
              </div>
            )}

            {status === 'success' && (
              <div className="flex flex-col items-center justify-center h-full text-green-500">
                <CheckCircle className="w-16 h-16 mb-4" />
                <p className="text-lg font-medium">QR Code lido com sucesso!</p>
              </div>
            )}

            {status === 'idle' && (
              <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <Camera className="w-16 h-16 mb-4" />
                <p className="text-lg font-medium">Iniciando scanner...</p>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-6">
          <button
            onClick={handleClose}
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            Cancelar
          </button>
          
          <button
            onClick={handleManualInput}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Inserir Manualmente
          </button>
        </div>

        {/* Info */}
        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <p className="text-sm text-blue-700 dark:text-blue-300">
            💡 <strong>Dica:</strong> Use o QR Code gerado pelo aplicativo móvel do hóspede ou digite o ID da reserva manualmente.
          </p>
        </div>
      </div>
    </div>
  );
}






