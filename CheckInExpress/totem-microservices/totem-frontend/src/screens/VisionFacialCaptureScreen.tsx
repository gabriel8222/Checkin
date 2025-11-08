/**
 * Facial Capture Screen - Vision Camera
 * Captura facial usando react-native-vision-camera
 * SEM BUGS - câmera frontal funciona perfeitamente!
 */
import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { useNavigation, useRoute, useFocusEffect, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import { RootStackParamList, ServiceType } from '../types';
import { validationService, sessionService } from '../services/api';

type VisionFacialCaptureScreenRouteProp = RouteProp<RootStackParamList, 'FacialCapture'>;
type VisionFacialCaptureScreenNavigationProp = StackNavigationProp<RootStackParamList, 'FacialCapture'>;

const VisionFacialCaptureScreen: React.FC = () => {
  const navigation = useNavigation<VisionFacialCaptureScreenNavigationProp>();
  const route = useRoute<VisionFacialCaptureScreenRouteProp>();
  const { serviceType, sessionId } = route.params;

  const [hasPermission, setHasPermission] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const camera = useRef<Camera>(null);
  const device = useCameraDevice('front');
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const isLandscape = dimensions.width > dimensions.height;

  // Monitorar orientação
  React.useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  // Solicitar permissões
  React.useEffect(() => {
    (async () => {
      const status = await Camera.requestCameraPermission();
      console.log('[VisionFacialCapture] Permissão da câmera:', status);
      setHasPermission(status === 'granted');
    })();
  }, []);

  // Gerenciar estado da câmera quando tela ganha/perde foco
  useFocusEffect(
    useCallback(() => {
      console.log('[VisionFacialCapture] ✅ Tela ganhou foco - ativando câmera FRONTAL');
      setIsActive(true);
      
      return () => {
        console.log('[VisionFacialCapture] 🔴 Tela perdeu foco - desativando câmera');
        setIsActive(false);
      };
    }, [])
  );

  const handleCapture = async () => {
    if (isCapturing || isProcessing || !camera.current) return;

    try {
      console.log('[VisionFacialCapture] 📸 Iniciando captura...');
      setIsCapturing(true);

      const photo = await camera.current.takePhoto({
        qualityPrioritization: 'quality',
        enableShutterSound: false,
      });

      console.log('[VisionFacialCapture] ✅ Foto capturada:', photo.path);
      
      // Validar reconhecimento facial
      await validateFacialRecognition(photo);

    } catch (error) {
      console.error('[VisionFacialCapture] ❌ Erro na captura:', error);
      Alert.alert('Erro', 'Não foi possível capturar a foto. Tente novamente.');
      setIsCapturing(false);
    }
  };

  const validateFacialRecognition = async (photo: any) => {
    try {
      console.log('[VisionFacialCapture] 🔍 Validando reconhecimento facial...');
      setIsProcessing(true);
      
      const sessionData = await sessionService.getSessionData(sessionId);
      
      const facialData = {
        uri: `file://${photo.path}`,
        width: photo.width,
        height: photo.height,
        reservationId: sessionData?.reservationData?.id,
        guestId: sessionData?.guestData?.id,
      };
      
      const validationResult = await validationService.validateFacialRecognition(facialData);
      
      console.log('[VisionFacialCapture] 📥 Resultado:', validationResult);
      
      if (!validationResult.success || !validationResult.match) {
        setIsCapturing(false);
        setIsProcessing(false);
        
        Alert.alert(
          'Reconhecimento Não Autorizado',
          validationResult.message || 'A foto não corresponde. Tente novamente ou procure a recepção.',
          [
            { text: 'Tentar Novamente', onPress: () => {} },
            { text: 'Cancelar', style: 'cancel', onPress: () => navigation.goBack() }
          ]
        );
        return;
      }
      
      // Sucesso!
      console.log('[VisionFacialCapture] ✅ Reconhecimento BEM-SUCEDIDO!');
      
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
      console.error('[VisionFacialCapture] ❌ Erro na validação facial:', error);
      setIsCapturing(false);
      setIsProcessing(false);
      
      Alert.alert(
        'Erro na Validação',
        error?.message || 'Erro ao validar reconhecimento facial.',
        [
          { text: 'Tentar Novamente', onPress: () => {} },
          { text: 'Cancelar', style: 'cancel', onPress: () => navigation.goBack() }
        ]
      );
    }
  };

  if (!hasPermission) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionText}>
            Permissão da câmera necessária para reconhecimento facial
          </Text>
          <TouchableOpacity
            style={styles.permissionButton}
            onPress={async () => {
              const status = await Camera.requestCameraPermission();
              setHasPermission(status === 'granted');
            }}
          >
            <Text style={styles.permissionButtonText}>Permitir Câmera</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!device) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.permissionContainer}>
          <ActivityIndicator size="large" color="#FF6B35" />
          <Text style={styles.permissionText}>Carregando câmera...</Text>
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
          Reconhecimento Facial
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Camera */}
      <View style={[styles.cameraContainer, isLandscape && styles.cameraContainerLandscape]}>
        {isProcessing ? (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }]}>
            <ActivityIndicator size="large" color="#FFD700" />
            <Text style={{ color: '#FFF', fontSize: 18, marginTop: 20 }}>
              Processando reconhecimento facial...
            </Text>
          </View>
        ) : (
          <>
            <Camera
              ref={camera}
              style={StyleSheet.absoluteFill}
              device={device}
              isActive={isActive}
              photo={true}
            />

            {/* Face Frame */}
            <View style={styles.overlay}>
              <View style={styles.faceFrame} />
              <Text style={styles.instruction}>
                Posicione seu rosto dentro da moldura
              </Text>
            </View>
          </>
        )}
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.captureButton, (isCapturing || isProcessing) && styles.captureButtonDisabled]}
          onPress={handleCapture}
          disabled={isCapturing || isProcessing}
        >
          <View style={styles.captureButtonIcon}>
            <Text style={styles.captureButtonIconText}>
              {isProcessing ? '⏳' : '📷'}
            </Text>
          </View>
          <Text style={styles.captureButtonText}>
            {isProcessing ? 'Processando...' : isCapturing ? 'Capturando...' : 'Capturar Rosto'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A1A',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  permissionText: {
    color: '#FFF',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 20,
  },
  permissionButton: {
    backgroundColor: '#FF6B35',
    padding: 15,
    borderRadius: 8,
  },
  permissionButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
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
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerTitle: {
    color: '#FFF',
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
  overlay: {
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
    borderRadius: 125,
    backgroundColor: 'transparent',
  },
  instruction: {
    color: '#FFF',
    fontSize: 16,
    marginTop: 20,
    textAlign: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 10,
    borderRadius: 8,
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
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  captureButtonIconText: {
    fontSize: 40,
  },
  captureButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default VisionFacialCaptureScreen;





