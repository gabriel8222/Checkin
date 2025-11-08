import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Alert,
  Dimensions,
  Modal,
} from 'react-native';
import { useNavigation, useRoute, RouteProp, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { RootStackParamList, ServiceType } from '../types';
import { validationService, sessionService } from '../services/api';
import { cameraManager } from '../utils/cameraManager';

type FacialCaptureScreenRouteProp = RouteProp<RootStackParamList, 'FacialCapture'>;
type FacialCaptureScreenNavigationProp = StackNavigationProp<RootStackParamList, 'FacialCapture'>;

const FacialCaptureScreen: React.FC = () => {
  const navigation = useNavigation<FacialCaptureScreenNavigationProp>();
  const route = useRoute<FacialCaptureScreenRouteProp>();
  const { serviceType, sessionId } = route.params;

  const [permission, requestPermission] = useCameraPermissions();
  const [isCapturing, setIsCapturing] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isPreparingCamera, setIsPreparingCamera] = useState(true);
  const [autoCaptureTimer, setAutoCaptureTimer] = useState<NodeJS.Timeout | null>(null);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const cameraRef = useRef<CameraView>(null);
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const isLandscape = dimensions.width > dimensions.height;

  const getCameraPermissions = async () => {
    console.log('[FacialCapture] Verificando permissões da câmera...');
    if (!permission) {
      console.log('[FacialCapture] Permissão não carregada ainda, aguardando...');
      return;
    }
    
    if (!permission.granted) {
      console.log('[FacialCapture] Permissão negada, solicitando...');
      const result = await requestPermission();
      console.log('[FacialCapture] Resultado da solicitação:', result);
    } else {
      console.log('[FacialCapture] Permissão já concedida');
    }
  };

  // Nota: onFacesDetected pode não estar disponível no Expo Camera atual
  // A detecção automática está desabilitada por enquanto
  // Use o botão manual ou aguarde a auto-captura após 5 segundos
  const handleFaceDetected = async (faces: any[]) => {
    // Se houver detecção de faces disponível, pode usar aqui
    // Por enquanto, desabilitado para evitar múltiplas capturas
    console.log('[FacialCapture] Faces detectadas:', faces.length);
  };

  const validateFacialRecognition = async (photo: any) => {
    try {
      console.log('[FacialCapture] 🔍 Iniciando validação facial REAL...');
      console.log('[FacialCapture] 📸 Foto capturada:', photo.uri ? 'URI presente' : 'Sem URI');
      
      setIsProcessing(true);
      
      // Obter dados da sessão primeiro
      const sessionData = await sessionService.getSessionData(sessionId);
      console.log('[FacialCapture] ✅ Dados da sessão obtidos:', {
        guestName: sessionData?.guestData?.fullName,
        reservationId: sessionData?.reservationData?.id
      });
      
      // Preparar dados da foto para envio
      const facialData = {
        uri: photo.uri,
        width: photo.width,
        height: photo.height,
        base64: photo.base64, // Se disponível
        reservationId: sessionData?.reservationData?.id,
        guestId: sessionData?.guestData?.id,
      };
      
      console.log('[FacialCapture] 📤 Enviando foto para validação no backend...');
      
      // Chamar API REAL de validação facial
      const validationResult = await validationService.validateFacialRecognition(facialData);
      
      console.log('[FacialCapture] 📥 Resultado da validação:', validationResult);
      
      if (!validationResult.success || !validationResult.match) {
        // Validação FALHOU
        console.error('[FacialCapture] ❌ Reconhecimento facial FALHOU:', validationResult.message);
        
        setIsCapturing(false);
        setIsProcessing(false);
        
        Alert.alert(
          'Reconhecimento Não Autorizado',
          validationResult.message || 'A foto não corresponde ao hóspede da reserva. Por favor, tente novamente ou procure a recepção.',
          [
            {
              text: 'Tentar Novamente',
              onPress: () => {
                // Permite nova tentativa
                setCameraReady(true);
              }
            },
            {
              text: 'Ir para Recepção',
              style: 'cancel',
              onPress: () => {
                navigation.navigate('Welcome');
              }
            }
          ]
        );
        return;
      }
      
      // Validação BEM-SUCEDIDA
      console.log('[FacialCapture] ✅ Reconhecimento facial BEM-SUCEDIDO!');
      console.log('[FacialCapture] 📊 Confiança:', validationResult.confidence);
      
      setIsCapturing(false);
      
      // Usar dados da sessão
      const guestName = sessionData?.guestData?.fullName || 'Hóspede';
      const checkinDate = sessionData?.reservationData?.checkinDate || new Date().toISOString();
      const checkoutDate = sessionData?.reservationData?.checkoutDate || new Date(Date.now() + 86400000).toISOString();
      const roomNumber = sessionData?.reservationData?.roomNumber || '---';
      const reservationCode = sessionData?.reservationData?.reservationCode;
      
      // Processar conclusão do check-in com dados de validação facial
      try {
        await validationService.processCheckinCompletion({
          ...sessionData,
          facialRecognitionData: {
            confidence: validationResult.confidence,
            match: true,
            timestamp: new Date().toISOString(),
            photoUri: photo.uri,
          }
        });
        console.log('[FacialCapture] ✅ Check-in processado com sucesso');
      } catch (completionError) {
        console.warn('[FacialCapture] ⚠️ Erro ao processar conclusão do check-in:', completionError);
        // Continua mesmo com erro, pois a validação facial passou
      }
      
      // Navegar para confirmação
      setIsProcessing(false);
      navigation.navigate('Confirmation', {
        serviceType,
        guestName,
        checkinDate,
        checkoutDate,
        roomNumber,
        sessionId: sessionId,
        reservationCode,
        facialValidated: true,
        facialConfidence: validationResult.confidence,
      });
      
    } catch (error: any) {
      console.error('[FacialCapture] ❌ ERRO na validação facial:', error);
      
      setIsCapturing(false);
      setIsProcessing(false);
      
      Alert.alert(
        'Erro na Validação',
        error?.message || 'Não foi possível validar o reconhecimento facial. Por favor, tente novamente ou procure a recepção.',
        [
          {
            text: 'Tentar Novamente',
            onPress: () => {
              setCameraReady(true);
            }
          },
          {
            text: 'Ir para Recepção',
            style: 'cancel',
            onPress: () => {
              navigation.navigate('Welcome');
            }
          }
        ]
      );
    }
  };

  const handleManualCapture = async () => {
    if (isCapturing || isProcessing) return;
    
    // Verificar se a câmera está pronta
    if (!cameraReady) {
      Alert.alert('Aguarde', 'Câmera ainda está inicializando. Por favor aguarde...');
      console.warn('[FacialCapture] Tentativa de captura com câmera não pronta');
      return;
    }
    
    // Cancelar auto-captura se o usuário clicar manualmente
    if (autoCaptureTimer) {
      clearTimeout(autoCaptureTimer);
      setAutoCaptureTimer(null);
    }
    
    setIsCapturing(true);
    setIsProcessing(true);
    
    try {
      console.log('[FacialCapture] Iniciando captura REAL da câmera');
      
      if (!cameraRef.current) {
        throw new Error('Referência da câmera não disponível');
      }

      // CAPTURA REAL DA FOTO
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: false,
        skipProcessing: false,
      });
      
      console.log('[FacialCapture] Foto capturada com sucesso:', {
        uri: photo.uri,
        width: photo.width,
        height: photo.height,
      });
      
      // Validar com a foto REAL
      await validateFacialRecognition(photo);
    } catch (error) {
      console.error('[FacialCapture] Erro ao capturar foto:', error);
      setIsCapturing(false);
      setIsProcessing(false);
      
      Alert.alert(
        'Erro na Captura',
        'Não foi possível capturar a foto. Tente novamente.',
        [
          {
            text: 'Tentar Novamente',
            onPress: () => {
              // Reset e permitir nova tentativa
            }
          }
        ]
      );
    }
  };

  useEffect(() => {
    console.log('[FacialCapture] Componente montado, solicitando permissões...');
    getCameraPermissions();
    
    // Listener para mudanças de dimensão
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    
    return () => {
      console.log('[FacialCapture] Componente desmontado, limpando timers...');
      if (autoCaptureTimer) {
        clearTimeout(autoCaptureTimer);
        setAutoCaptureTimer(null);
      }
      subscription?.remove();
    };
  }, []);

  // Controlar ativação da câmera quando a tela é montada
  useEffect(() => {
    console.log('[FacialCapture] 🎬 Tela montada - AGUARDANDO 4 segundos antes de ativar câmera...');
    
    let isMounted = true;
    setIsPreparingCamera(true);
    
    // CRÍTICO: Aguardar 4 segundos para garantir que QRScanner foi destruído
    const activationTimer = setTimeout(() => {
      if (isMounted) {
        console.log('[FacialCapture] ⏰ 4 segundos passados - solicitando câmera FACIAL ao manager');
        
        cameraManager.requestCamera('FACIAL').then((allowed) => {
          if (allowed && isMounted) {
            console.log('[FacialCapture] ✅ Câmera FACIAL autorizada pelo manager');
            setIsCameraActive(true);
            setIsPreparingCamera(false);
          } else {
            console.warn('[FacialCapture] ⚠️ Câmera FACIAL NÃO autorizada ou componente desmontado');
            setIsPreparingCamera(false);
          }
        }).catch((error) => {
          console.error('[FacialCapture] ❌ Erro ao solicitar câmera:', error);
          setIsPreparingCamera(false);
        });
      }
    }, 4000); // 4 segundos de espera
    
    return () => {
      isMounted = false;
      clearTimeout(activationTimer);
      console.log('[FacialCapture] 🔴 Componente desmontado - limpando recursos');
      setIsCameraActive(false);
      setCameraReady(false);
      setIsCapturing(false);
      setIsProcessing(false);
      setIsPreparingCamera(false);
      cameraRef.current = null;
      if (autoCaptureTimer) {
        clearTimeout(autoCaptureTimer);
        setAutoCaptureTimer(null);
      }
      
      // Liberar câmera no manager
      cameraManager.releaseCamera('FACIAL');
      console.log('[FacialCapture] ✅ Câmera FACIAL completamente liberada');
    };
  }, []); // Executar apenas na montagem

  // Monitorar mudanças na permissão
  useEffect(() => {
    console.log('[FacialCapture] Estado da permissão mudou:', {
      permission: permission,
      granted: permission?.granted,
      canAskAgain: permission?.canAskAgain,
    });
    
    if (permission?.granted && !cameraReady) {
      console.log('[FacialCapture] Permissão concedida, aguardando câmera inicializar...');
    }
  }, [permission, cameraReady]);

  // Iniciar auto-captura SOMENTE após câmera estar pronta
  useEffect(() => {
    if (cameraReady && !isCapturing && !isProcessing && !autoCaptureTimer) {
      console.log('[FacialCapture] Câmera pronta, iniciando contador de auto-captura (15 segundos)');
      
      const timer = setTimeout(() => {
        if (!isCapturing && !isProcessing) {
          console.log('[FacialCapture] Auto-captura iniciada após 15 segundos');
          handleManualCapture();
        }
      }, 15000); // 15 segundos para o usuário se posicionar
      
      setAutoCaptureTimer(timer);
    }
  }, [cameraReady]);

  const handleBack = () => {
    navigation.goBack();
  };

  const handleHelp = () => {
    setShowHelpModal(true);
  };

  if (!permission) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.message}>Solicitando permissão da câmera...</Text>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.message}>Permissão da câmera negada</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Solicitar Permissão</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#FF6B35" />
      
      {/* Header - Layout adaptável para landscape */}
      <View style={[styles.header, isLandscape && styles.headerLandscape]}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, isLandscape && styles.headerTitleLandscape]}>Reconhecimento Facial</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Camera View - Layout adaptável para landscape */}
      <View style={[styles.cameraContainer, isLandscape && styles.cameraContainerLandscape]}>
        {isPreparingCamera ? (
          <View style={[styles.camera, isLandscape && styles.cameraLandscape, { backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }]}>
          <Text style={{ color: '#FFD700', fontSize: 22, textAlign: 'center', padding: 20, marginBottom: 10 }}>
            ⏳ Preparando câmera facial...
          </Text>
          <Text style={{ color: '#FFF', fontSize: 14, textAlign: 'center', padding: 10, opacity: 0.8 }}>
            Aguardando liberação da câmera anterior{'\n'}
            (4 segundos - aguarde...)
          </Text>
          </View>
        ) : !isCameraActive ? (
          <View style={[styles.camera, isLandscape && styles.cameraLandscape, { backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }]}>
            <Text style={{ color: '#FFF', fontSize: 18, textAlign: 'center', padding: 20 }}>
              Ativando câmera...
            </Text>
          </View>
        ) : !permission ? (
          <View style={[styles.camera, isLandscape && styles.cameraLandscape, { backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }]}>
            <Text style={{ color: '#FFF', fontSize: 18, textAlign: 'center', padding: 20 }}>
              Verificando permissões...
            </Text>
          </View>
        ) : !permission.granted ? (
          <View style={[styles.camera, isLandscape && styles.cameraLandscape, { backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }]}>
            <Text style={{ color: '#FFF', fontSize: 18, textAlign: 'center', padding: 20, marginBottom: 20 }}>
              Permissão da câmera necessária
            </Text>
            <TouchableOpacity
              style={{ backgroundColor: '#FF6B35', padding: 15, borderRadius: 8 }}
              onPress={async () => {
                console.log('[FacialCapture] Usuário clicou para solicitar permissão');
                const result = await requestPermission();
                console.log('[FacialCapture] Resultado da solicitação:', result);
              }}
            >
              <Text style={{ color: '#FFF', fontSize: 16, fontWeight: 'bold' }}>
                Solicitar Permissão
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <CameraView
              key={`facial-camera-${sessionId}`} // Key único baseado em sessionId para forçar recriação
              ref={cameraRef}
              style={[styles.camera, isLandscape && styles.cameraLandscape]}
              facing="front"
              enableTorch={false}
              onCameraReady={() => {
                console.log('[FacialCapture] ✅ Câmera PRONTA para captura');
                setCameraReady(true);
              }}
              onMountError={(error) => {
                console.error('[FacialCapture] ❌ Erro ao montar câmera:', error);
                Alert.alert(
                  'Erro na Câmera',
                  'Não foi possível inicializar a câmera. Tente reiniciar o app.\n\n' + 
                  (error?.message || 'Erro desconhecido'),
                  [{ text: 'OK' }]
                );
              }}
            />
            {!cameraReady && (
              <View style={[styles.camera, isLandscape && styles.cameraLandscape, { 
                position: 'absolute', 
                backgroundColor: 'rgba(0,0,0,0.7)', 
                justifyContent: 'center', 
                alignItems: 'center' 
              }]}>
                <Text style={{ color: '#FFF', fontSize: 18, textAlign: 'center', padding: 20 }}>
                  Inicializando câmera...
                </Text>
              </View>
            )}
          </>
        )}
        
        {/* Face Frame - Ajustado para landscape */}
        <View style={[styles.faceFrame, isLandscape && styles.faceFrameLandscape]} />
        
        {/* Camera Controls */}
        <View style={[styles.cameraControls, isLandscape && styles.cameraControlsLandscape]}>
          <TouchableOpacity style={styles.controlButton} onPress={handleHelp}>
            <Text style={styles.controlButtonText}>?</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Manual Capture Button - Layout adaptável para landscape */}
      <View style={[styles.captureButtonContainer, isLandscape && styles.captureButtonContainerLandscape]}>
        <TouchableOpacity 
          style={[styles.captureButton, (isCapturing || isProcessing) && styles.captureButtonDisabled, isLandscape && styles.captureButtonLandscape]} 
          onPress={handleManualCapture}
          disabled={isCapturing || isProcessing}
        >
          <View style={[styles.captureButtonIcon, isLandscape && styles.captureButtonIconLandscape]}>
            <Text style={[styles.captureButtonIconText, isLandscape && styles.captureButtonIconTextLandscape]}>
              {isProcessing ? '⏳' : '📷'}
            </Text>
          </View>
          <Text style={[styles.captureButtonText, isLandscape && styles.captureButtonTextLandscape]}>
            {isProcessing ? 'Processando...' : isCapturing ? 'Capturando...' : cameraReady ? 'Capturar Rosto' : 'Inicializando câmera...'}
          </Text>
          {!isCapturing && !isProcessing && cameraReady && (
            <Text style={[styles.autoCaptureHint, isLandscape && styles.autoCaptureHintLandscape]}>
              (Auto-captura em 15 segundos)
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Processing Overlay */}
      {isProcessing && (
        <View style={styles.processingOverlay}>
          <View style={styles.processingCard}>
            <Text style={styles.processingIcon}>⏳</Text>
            <Text style={styles.processingTitle}>Processando...</Text>
            <Text style={styles.processingSubtitle}>Validando reconhecimento facial</Text>
          </View>
        </View>
      )}

      {/* Help Modal */}
      <Modal
        visible={showHelpModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowHelpModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.customModalContent}>
            <View style={styles.customModalHeader}>
              <Text style={styles.customModalTitle}>Ajuda - Reconhecimento Facial</Text>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setShowHelpModal(false)}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.customModalBody}>
              <Text style={styles.customModalMessage}>
                Posicione seu rosto dentro da moldura laranja e toque no botão para capturar.
              </Text>
              <Text style={styles.customModalSubMessage}>
                No modo de teste, qualquer captura será aceita automaticamente.
              </Text>
            </View>
            <View style={styles.customModalFooter}>
              <TouchableOpacity 
                style={styles.customModalButton}
                onPress={() => setShowHelpModal(false)}
              >
                <Text style={styles.customModalButtonText}>Entendi</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    backgroundColor: '#FF6B35',
    paddingVertical: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLandscape: {
    paddingVertical: 15,
    paddingHorizontal: 30,
  },
  headerTitleLandscape: {
    fontSize: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
  },
  cameraContainerLandscape: {
    flexDirection: 'row',
  },
  camera: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  cameraLandscape: {
    width: '100%',
    height: '100%',
  },
  faceFrame: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 250,
    height: 250,
    marginTop: -125,
    marginLeft: -125,
    borderWidth: 3,
    borderColor: '#FF6B35',
    borderRadius: 20,
    backgroundColor: 'transparent',
  },
  faceFrameLandscape: {
    width: 350,
    height: 350,
    marginTop: -175,
    marginLeft: -175,
  },
  cameraControls: {
    position: 'absolute',
    top: 20,
    right: 20,
    gap: 10,
  },
  cameraControlsLandscape: {
    top: 15,
    right: 30,
  },
  controlButton: {
    width: 40,
    height: 40,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  footer: {
    backgroundColor: '#FF6B35',
    paddingVertical: 30,
    paddingHorizontal: 40,
    alignItems: 'center',
  },
  captureButton: {
    alignItems: 'center',
  },
  captureButtonDisabled: {
    opacity: 0.6,
  },
  captureButtonIcon: {
    width: 60,
    height: 60,
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  captureButtonIconText: {
    fontSize: 24,
  },
  captureButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  message: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    color: '#FFFFFF',
    fontSize: 18,
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#FF6B35',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 25,
    alignSelf: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  processingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  processingCard: {
    backgroundColor: '#FFFFFF',
    padding: 30,
    borderRadius: 20,
    alignItems: 'center',
    minWidth: 250,
  },
  processingIcon: {
    fontSize: 50,
    marginBottom: 15,
  },
  processingTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
  },
  processingSubtitle: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
  },
  captureButtonContainer: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  captureButtonContainerLandscape: {
    bottom: 20,
    left: 'auto',
    right: 30,
    alignItems: 'flex-end',
  },
  captureButton: {
    backgroundColor: '#FF6B35',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 25,
    alignItems: 'center',
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  captureButtonLandscape: {
    flexDirection: 'column',
    paddingVertical: 12,
    paddingHorizontal: 25,
    alignItems: 'center',
    minWidth: 120,
  },
  captureButtonDisabled: {
    backgroundColor: '#CCCCCC',
  },
  captureButtonIcon: {
    width: 40,
    height: 40,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  captureButtonIconLandscape: {
    marginRight: 0,
    marginBottom: 8,
  },
  captureButtonIconText: {
    fontSize: 16,
  },
  captureButtonIconTextLandscape: {
    fontSize: 20,
  },
  captureButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  captureButtonTextLandscape: {
    fontSize: 14,
    textAlign: 'center',
  },
  autoCaptureHint: {
    color: '#FFFFFF',
    fontSize: 12,
    opacity: 0.8,
    marginTop: 5,
    fontStyle: 'italic',
  },
  autoCaptureHintLandscape: {
    fontSize: 10,
    marginTop: 3,
    textAlign: 'center',
  },
  // Custom Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  customModalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    width: '90%',
    maxWidth: 500,
    overflow: 'hidden',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  customModalHeader: {
    backgroundColor: '#FF6B35',
    paddingVertical: 20,
    paddingHorizontal: 25,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  customModalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flex: 1,
    paddingRight: 10,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  customModalBody: {
    padding: 25,
  },
  customModalMessage: {
    fontSize: 16,
    color: '#333333',
    lineHeight: 24,
    marginBottom: 12,
  },
  customModalSubMessage: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
    fontStyle: 'italic',
  },
  customModalFooter: {
    padding: 20,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    backgroundColor: '#FAFAFA',
  },
  customModalButton: {
    backgroundColor: '#FF6B35',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  customModalButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default FacialCaptureScreen;
