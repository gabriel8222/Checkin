'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera, User, CheckCircle, XCircle, AlertTriangle, RefreshCw } from 'lucide-react';
import { faceRecognitionService } from '@/services/faceRecognitionService';

interface FaceRecognitionProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (faceId: string) => void;
  onError: (error: string) => void;
  guestName?: string;
  existingFaceId?: string; // Para verificação no checkout
  mode: 'checkin' | 'checkout';
}

export default function FaceRecognition({
  isOpen,
  onClose,
  onSuccess,
  onError,
  guestName = 'Hóspede',
  existingFaceId,
  mode
}: FaceRecognitionProps) {
  const [status, setStatus] = useState<'idle' | 'capturing' | 'processing' | 'success' | 'error' | 'verifying'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<number | null>(null);
  const [countdown, setCountdown] = useState<number>(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
    };
  }, [isOpen]);

  const startCamera = async () => {
    try {
      setStatus('capturing');
      setError(null);

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        }
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

      // Iniciar contagem regressiva para captura automática
      startCountdown();

    } catch (err: any) {
      console.error('Erro ao acessar câmera:', err);
      setError('Não foi possível acessar a câmera. Verifique as permissões.');
      setStatus('error');
      onError('Erro ao acessar câmera');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
    }
  };

  const startCountdown = () => {
    setCountdown(3);
    countdownIntervalRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          if (countdownIntervalRef.current) {
            clearInterval(countdownIntervalRef.current);
          }
          capturePhoto();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const capturePhoto = async () => {
    try {
      setStatus('processing');

      if (!videoRef.current || !canvasRef.current) {
        throw new Error('Elementos de captura não disponíveis');
      }

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        throw new Error('Contexto do canvas não disponível');
      }

      // Configurar canvas
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      // Desenhar frame atual no canvas
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Converter para blob
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Erro ao converter imagem'));
          }
        }, 'image/jpeg', 0.8);
      });

      // Processar com Azure Face API
      await processFaceRecognition(blob);

    } catch (err: any) {
      console.error('Erro ao capturar foto:', err);
      setError('Erro ao capturar foto');
      setStatus('error');
      onError('Erro ao capturar foto');
    }
  };

  const processFaceRecognition = async (imageBlob: Blob) => {
    try {
      // Verificar configuração do Azure
      if (!faceRecognitionService.validateConfig()) {
        // Simular reconhecimento para desenvolvimento
        await simulateFaceRecognition();
        return;
      }

      // Detectar faces
      const faces = await faceRecognitionService.detectFaces(imageBlob);

      if (faces.length === 0) {
        setError('Nenhuma face detectada. Posicione-se melhor na câmera.');
        setStatus('error');
        return;
      }

      if (faces.length > 1) {
        setError('Múltiplas faces detectadas. Certifique-se de que apenas você está na imagem.');
        setStatus('error');
        return;
      }

      const detectedFace = faces[0];

      if (mode === 'checkout' && existingFaceId) {
        // Verificar se é a mesma pessoa (checkout)
        setStatus('verifying');
        const verification = await faceRecognitionService.verifyFaces(detectedFace.faceId, existingFaceId);
        
        setConfidence(verification.confidence);
        
        if (verification.isIdentical && verification.confidence > 0.7) {
          setStatus('success');
          setTimeout(() => {
            onSuccess(detectedFace.faceId);
          }, 1500);
        } else {
          setError(`Verificação falhou. Confiança: ${(verification.confidence * 100).toFixed(1)}%`);
          setStatus('error');
        }
      } else {
        // Check-in: apenas detectar e retornar face ID
        setStatus('success');
        setTimeout(() => {
          onSuccess(detectedFace.faceId);
        }, 1500);
      }

    } catch (err: any) {
      console.error('Erro no reconhecimento facial:', err);
      setError('Erro no reconhecimento facial');
      setStatus('error');
      onError('Erro no reconhecimento facial');
    }
  };

  const simulateFaceRecognition = async () => {
    // Simular delay do processamento
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Simular sucesso
    setConfidence(0.95);
    setStatus('success');
    
    setTimeout(() => {
      onSuccess('mock-face-id-' + Date.now());
    }, 1500);
  };

  const handleRetry = () => {
    setStatus('capturing');
    setError(null);
    setConfidence(null);
    setCountdown(0);
    startCountdown();
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-2xl mx-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              {mode === 'checkin' ? 'Reconhecimento Facial - Check-in' : 'Verificação Facial - Check-out'}
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {guestName}
            </p>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <XCircle className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </div>

        {/* Camera Area */}
        <div className="relative">
          <div className="relative w-full h-64 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
            {status === 'capturing' && (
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
                  <div className="w-32 h-32 border-2 border-green-500 border-dashed rounded-full bg-green-500 bg-opacity-10 flex items-center justify-center">
                    <User className="w-8 h-8 text-green-500" />
                  </div>
                </div>

                {/* Contagem regressiva */}
                {countdown > 0 && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="bg-black bg-opacity-70 text-white rounded-full w-20 h-20 flex items-center justify-center text-2xl font-bold">
                      {countdown}
                    </div>
                  </div>
                )}
              </>
            )}

            {status === 'processing' && (
              <div className="flex flex-col items-center justify-center h-full text-blue-500">
                <RefreshCw className="w-16 h-16 mb-4 animate-spin" />
                <p className="text-lg font-medium">Processando...</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Analisando reconhecimento facial
                </p>
              </div>
            )}

            {status === 'verifying' && (
              <div className="flex flex-col items-center justify-center h-full text-yellow-500">
                <RefreshCw className="w-16 h-16 mb-4 animate-spin" />
                <p className="text-lg font-medium">Verificando...</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Comparando com dados cadastrados
                </p>
              </div>
            )}

            {status === 'success' && (
              <div className="flex flex-col items-center justify-center h-full text-green-500">
                <CheckCircle className="w-16 h-16 mb-4" />
                <p className="text-lg font-medium">
                  {mode === 'checkin' ? 'Face reconhecida!' : 'Verificação aprovada!'}
                </p>
                {confidence && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Confiança: {(confidence * 100).toFixed(1)}%
                  </p>
                )}
              </div>
            )}

            {status === 'error' && (
              <div className="flex flex-col items-center justify-center h-full text-red-500">
                <AlertTriangle className="w-16 h-16 mb-4" />
                <p className="text-lg font-medium mb-2">Verificação falhou</p>
                <p className="text-sm text-center text-gray-600 dark:text-gray-400">
                  {error}
                </p>
              </div>
            )}

            {status === 'idle' && (
              <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <Camera className="w-16 h-16 mb-4" />
                <p className="text-lg font-medium">Iniciando câmera...</p>
              </div>
            )}
          </div>

          {/* Canvas oculto para captura */}
          <canvas
            ref={canvasRef}
            className="hidden"
          />
        </div>

        {/* Instructions */}
        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <p className="text-sm text-blue-700 dark:text-blue-300">
            💡 <strong>Instruções:</strong> Posicione seu rosto centralizado na área verde. 
            Mantenha boa iluminação e remova óculos escuros se necessário.
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-6">
          <button
            onClick={handleClose}
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            Cancelar
          </button>
          
          {status === 'error' && (
            <button
              onClick={handleRetry}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Tentar Novamente
            </button>
          )}
        </div>
      </div>
    </div>
  );
}






