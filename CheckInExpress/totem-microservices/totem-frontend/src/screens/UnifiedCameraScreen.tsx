/**
 * Unified Camera Screen
 * UMA ÚNICA CÂMERA que alterna entre QR Scanner e Facial Capture
 * SOLUÇÃO DEFINITIVA para o problema "Camera component could not be rendered"
 */
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Alert,
  Modal,
  TextInput,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { RootStackParamList, ServiceType } from '../types';
import { validationService, sessionService } from '../services/api';

type UnifiedCameraScreenRouteProp = RouteProp<RootStackParamList, 'UnifiedCamera'>;
type UnifiedCameraScreenNavigationProp = StackNavigationProp<RootStackParamList, 'UnifiedCamera'>;

type CameraMode = 'QR' | 'FACIAL';

const UnifiedCameraScreen: React.FC = () => {
  const navigation = useNavigation<UnifiedCameraScreenNavigationProp>();
  const route = useRoute<UnifiedCameraScreenRouteProp>();
  const { serviceType, sessionId, mode: initialMode } = route.params;

  const [permission, requestPermission] = useCameraPermissions();
  const [cameraMode, setCameraMode] = useState<CameraMode>(initialMode || 'QR');
  const [scanned, setScanned] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [showCamera] = useState(true); // Mantém câmera sempre montada
  const [showManualInput, setShowManualInput] = useState(false);
  const [reservationCode, setReservationCode] = useState('');
  const [cpf, setCpf] = useState('');
  const cameraRef = useRef<CameraView>(null);
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const isLandscape = dimensions.width > dimensions.height;

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission]);

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  // ============================
  // QR CODE FUNCTIONS
  // ============================

  const handleBarCodeScanned = ({ type, data }: { type: string; data: string }) => {
    if (scanned || cameraMode !== 'QR') return;
    
    setScanned(true);
    console.log(`[UnifiedCamera] QR Code scanned: ${data}`);
    validateQRCode(data);
  };

  const validateQRCode = async (qrData: string) => {
    try {
      const validationResult = await validationService.validateQRCode(qrData);
      
      if (validationResult.success) {
        // SOLUÇÃO DEFINITIVA: Navegar para tela intermediária (FacialOrientation)
        // Isso força unmount completo da câmera QR
        console.log('[UnifiedCamera] ✅ QR válido - Navegando para orientação facial...');
        
        navigation.navigate('FacialOrientation', {
          serviceType,
          sessionId: validationResult.data?.sessionId || sessionId || 'temp-session',
        });
      } else {
        Alert.alert('QR Code Inválido', validationResult.message || 'Tente novamente.');
        setScanned(false);
      }
    } catch (error) {
      console.error('[UnifiedCamera] Erro na validação QR:', error);
      Alert.alert('Erro', 'Falha na validação. Verifique sua conexão.');
      setScanned(false);
    }
  };

  const handleManualInput = () => {
    setReservationCode('');
    setCpf('');
    setShowManualInput(true);
  };

  const formatCPF = (text: string) => {
    const numbers = text.replace(/\D/g, '');
    const limited = numbers.substring(0, 11);
    
    if (limited.length <= 3) return limited;
    if (limited.length <= 6) return `${limited.slice(0, 3)}.${limited.slice(3)}`;
    if (limited.length <= 9) return `${limited.slice(0, 3)}.${limited.slice(3, 6)}.${limited.slice(6)}`;
    return `${limited.slice(0, 3)}.${limited.slice(3, 6)}.${limited.slice(6, 9)}-${limited.slice(9)}`;
  };

  const handleCpfChange = (text: string) => {
    const formatted = formatCPF(text);
    setCpf(formatted);
  };

  const handleManualSubmit = async () => {
    console.log('[UnifiedCamera] Validando entrada manual:', { reservationCode, cpf });

    if (!reservationCode && !cpf) {
      Alert.alert('Atenção', 'Digite o código da reserva OU o CPF');
      return;
    }

    try {
      const codeToValidate = cpf || reservationCode;
      const validationResult = await validationService.validateReservationCode(codeToValidate);
      
      if (validationResult.success) {
        setShowManualInput(false);
        
        // SOLUÇÃO DEFINITIVA: Navegar para tela intermediária (FacialOrientation)
        // Isso força unmount completo da câmera QR
        console.log('[UnifiedCamera] ✅ Código válido - Navegando para orientação facial...');
        
        navigation.navigate('FacialOrientation', {
          serviceType,
          sessionId: validationResult.data?.sessionId || sessionId || 'temp-session',
        });
      } else {
        Alert.alert('Código Inválido', validationResult.message || 'Verifique o código e tente novamente.');
      }
    } catch (error: any) {
      console.error('[UnifiedCamera] Erro na validação:', error);
      Alert.alert('Erro', error.message || 'Falha na validação.');
    }
  };

  // ============================
  // FACIAL RECOGNITION FUNCTIONS
  // ============================

  const handleFacialCapture = async () => {
    if (isCapturing || isProcessing || !cameraReady) return;

    console.log('[UnifiedCamera] 📸 Iniciando captura facial...');
    setIsCapturing(true);

    try {
      const photo = await cameraRef.current?.takePictureAsync({
        quality: 0.8,
        base64: false,
        skipProcessing: false,
      });

      if (!photo) {
        throw new Error('Falha ao capturar foto');
      }

      console.log('[UnifiedCamera] ✅ Foto capturada:', photo.uri);
      
      // Validar reconhecimento facial
      await validateFacialRecognition(photo);

    } catch (error) {
      console.error('[UnifiedCamera] Erro na captura:', error);
      setIsCapturing(false);
      Alert.alert('Erro', 'Não foi possível capturar a foto. Tente novamente.');
    }
  };

  const validateFacialRecognition = async (photo: any) => {
    try {
      console.log('[UnifiedCamera] 🔍 Validando reconhecimento facial...');
      setIsProcessing(true);
      
      const sessionData = await sessionService.getSessionData(sessionId);
      
      const facialData = {
        uri: photo.uri,
        width: photo.width,
        height: photo.height,
        reservationId: sessionData?.reservationData?.id,
        guestId: sessionData?.guestData?.id,
      };
      
      const validationResult = await validationService.validateFacialRecognition(facialData);
      
      console.log('[UnifiedCamera] 📥 Resultado:', validationResult);
      
      if (!validationResult.success || !validationResult.match) {
        setIsCapturing(false);
        setIsProcessing(false);
        
        Alert.alert(
          'Reconhecimento Não Autorizado',
          validationResult.message || 'A foto não corresponde. Tente novamente ou procure a recepção.',
          [
            { text: 'Tentar Novamente', onPress: () => setCameraReady(true) },
            { text: 'Cancelar', style: 'cancel', onPress: () => navigation.navigate('Welcome') }
          ]
        );
        return;
      }
      
      // Sucesso!
      console.log('[UnifiedCamera] ✅ Reconhecimento BEM-SUCEDIDO!');
      
      const guestName = sessionData?.guestData?.fullName || 'Hóspede';
      const checkinDate = sessionData?.reservationData?.checkinDate || new Date().toISOString();
      const checkoutDate = sessionData?.reservationData?.checkoutDate || new Date(Date.now() + 86400000).toISOString();
      const roomNumber = sessionData?.reservationData?.roomNumber || '---';
      const reservationCode = sessionData?.reservationData?.reservationCode;
      
      setIsProcessing(false);
      navigation.navigate('Confirmation', {
        serviceType,
        guestName,
        checkinDate,
        checkoutDate,
        roomNumber,
        sessionId,
        reservationCode,
        facialValidated: true,
        facialConfidence: validationResult.confidence,
      });
      
    } catch (error: any) {
      console.error('[UnifiedCamera] ❌ Erro na validação facial:', error);
      setIsCapturing(false);
      setIsProcessing(false);
      
      Alert.alert(
        'Erro na Validação',
        error?.message || 'Erro ao validar reconhecimento facial.',
        [
          { text: 'Tentar Novamente', onPress: () => setCameraReady(true) },
          { text: 'Cancelar', style: 'cancel', onPress: () => navigation.navigate('Welcome') }
        ]
      );
    }
  };

  // ============================
  // RENDER
  // ============================

  if (!permission) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#FF6B35" />
        <Text style={{ color: '#FFF', marginTop: 20 }}>Carregando...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <Text style={{ color: '#FFF', fontSize: 18, textAlign: 'center', marginBottom: 20 }}>
            Permissão da câmera necessária
          </Text>
          <TouchableOpacity
            style={{ backgroundColor: '#FF6B35', padding: 15, borderRadius: 8 }}
            onPress={requestPermission}
          >
            <Text style={{ color: '#FFF', fontSize: 16, fontWeight: 'bold' }}>
              Solicitar Permissão
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={[styles.header, isLandscape && styles.headerLandscape]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, isLandscape && styles.headerTitleLandscape]}>
          {cameraMode === 'QR' ? 'Escanear QR Code' : 'Reconhecimento Facial'}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* CÂMERA QR - Única responsabilidade é escanear QR codes */}
      <View style={[styles.cameraContainer, isLandscape && styles.cameraContainerLandscape]}>
        {isProcessing ? (
          <View style={styles.processingOverlay}>
            <ActivityIndicator size="large" color="#FFD700" />
            <Text style={styles.processingText}>Validando reserva...</Text>
          </View>
        ) : showCamera && cameraMode === 'QR' ? (
          <CameraView
            key="qr-camera-only"
            ref={cameraRef}
            style={[styles.camera, isLandscape && styles.cameraLandscape]}
            facing="back"
            enableTorch={false}
            onBarcodeScanned={!scanned ? handleBarCodeScanned : undefined}
            barcodeScannerSettings={{
              barcodeTypes: ['qr', 'pdf417'],
            }}
            onCameraReady={() => {
              console.log('[UnifiedCamera] ✅ Câmera PRONTA (modo: QR)');
              setCameraReady(true);
            }}
            onMountError={(error) => {
              console.error('[UnifiedCamera] ❌ Erro ao montar câmera:', error);
              Alert.alert('Erro', 'Não foi possível inicializar a câmera. Reinicie o app.');
            }}
          />
        ) : (
          <View style={styles.statusOverlay}>
            <ActivityIndicator size="large" color="#FFD700" />
            <Text style={styles.statusText}>Inicializando câmera...</Text>
          </View>
        )}

        {/* Overlay para QR */}
        {!isProcessing && cameraReady && (
          <View style={styles.qrOverlay}>
            <View style={styles.qrFrame} />
            <Text style={styles.qrInstruction}>
              Posicione o QR Code dentro da moldura
            </Text>
          </View>
        )}

        {/* Status Overlay */}
        {!cameraReady && !isProcessing && (
          <View style={styles.statusOverlay}>
            <ActivityIndicator size="large" color="#FFD700" />
            <Text style={styles.statusText}>Inicializando câmera...</Text>
          </View>
        )}
      </View>

      {/* Footer - Apenas para QR */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.manualButton}
          onPress={handleManualInput}
        >
          <Text style={styles.manualButtonText}>✍️ Entrada Manual</Text>
        </TouchableOpacity>
        {scanned && (
          <Text style={styles.scannedText}>✅ QR Code detectado</Text>
        )}
      </View>

      {/* Modal de Entrada Manual */}
      <Modal
        visible={showManualInput}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowManualInput(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Entrada Manual</Text>
            <Text style={styles.modalSubtitle}>Digite o código da reserva OU o CPF:</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Código da Reserva"
              value={reservationCode}
              onChangeText={setReservationCode}
              autoCapitalize="characters"
              placeholderTextColor="#999"
            />
            
            <Text style={styles.orText}>OU</Text>
            
            <TextInput
              style={styles.input}
              placeholder="CPF (123.456.789-00)"
              value={cpf}
              onChangeText={handleCpfChange}
              keyboardType="numeric"
              maxLength={14}
              placeholderTextColor="#999"
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowManualInput(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleManualSubmit}
              >
                <Text style={styles.confirmButtonText}>Validar</Text>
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
    backgroundColor: '#1A1A1A',
  },
  header: {
    flexDirection: 'row',
    backgroundColor: '#FF6B35',
    paddingVertical: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLandscape: {
    paddingVertical: 15,
    paddingHorizontal: 30,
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
  headerTitleLandscape: {
    fontSize: 20,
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
  qrOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qrFrame: {
    width: 250,
    height: 250,
    borderWidth: 3,
    borderColor: '#00FF00',
    borderRadius: 20,
    backgroundColor: 'transparent',
  },
  qrInstruction: {
    color: '#FFFFFF',
    fontSize: 16,
    marginTop: 20,
    textAlign: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 10,
    borderRadius: 8,
  },
  facialOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  faceFrame: {
    width: 250,
    height: 250,
    borderWidth: 3,
    borderColor: '#FF6B35',
    borderRadius: 20,
    backgroundColor: 'transparent',
  },
  facialInstruction: {
    color: '#FFFFFF',
    fontSize: 16,
    marginTop: 20,
    textAlign: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 10,
    borderRadius: 8,
  },
  statusOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 18,
    marginTop: 20,
  },
  processingOverlay: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  processingText: {
    color: '#FFFFFF',
    fontSize: 18,
    marginTop: 20,
  },
  transitionOverlay: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  transitionText: {
    color: '#FFD700',
    fontSize: 18,
    marginTop: 20,
    textAlign: 'center',
  },
  footer: {
    backgroundColor: '#FF6B35',
    paddingVertical: 30,
    paddingHorizontal: 40,
    alignItems: 'center',
  },
  manualButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  manualButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  scannedText: {
    color: '#00FF00',
    fontSize: 14,
    marginTop: 10,
  },
  captureButton: {
    alignItems: 'center',
  },
  captureButtonDisabled: {
    opacity: 0.6,
  },
  captureButtonIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  captureButtonIconText: {
    fontSize: 40,
  },
  captureButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 30,
    width: '85%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 10,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    marginBottom: 15,
    backgroundColor: '#F5F5F5',
  },
  orText: {
    textAlign: 'center',
    color: '#999',
    marginVertical: 10,
    fontSize: 14,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 8,
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#DDD',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  confirmButton: {
    backgroundColor: '#FF6B35',
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default UnifiedCameraScreen;

