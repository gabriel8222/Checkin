/**
 * QR Scanner Screen - Vision Camera
 * Scanner de QR Code usando react-native-vision-camera
 * SEM BUGS de múltiplas instâncias!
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
  Modal,
  TextInput,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { useNavigation, useRoute, useFocusEffect, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Camera, useCameraDevice, useCodeScanner } from 'react-native-vision-camera';
import { RootStackParamList, ServiceType } from '../types';
import { validationService, sessionService } from '../services/api';

type VisionQRScannerScreenRouteProp = RouteProp<RootStackParamList, 'QRScanner'>;
type VisionQRScannerScreenNavigationProp = StackNavigationProp<RootStackParamList, 'QRScanner'>;

const VisionQRScannerScreen: React.FC = () => {
  const navigation = useNavigation<VisionQRScannerScreenNavigationProp>();
  const route = useRoute<VisionQRScannerScreenRouteProp>();
  const { serviceType } = route.params;

  const [hasPermission, setHasPermission] = useState(false);
  const [isScanning, setIsScanning] = useState(true);
  const [showManualInput, setShowManualInput] = useState(false);
  const [reservationCode, setReservationCode] = useState('');
  const [cpf, setCpf] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const device = useCameraDevice('back');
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
      console.log('[VisionQRScanner] Permissão da câmera:', status);
      setHasPermission(status === 'granted');
    })();
  }, []);

  // Gerenciar estado de scanning quando tela ganha/perde foco
  useFocusEffect(
    useCallback(() => {
      console.log('[VisionQRScanner] Tela ganhou foco');
      setIsScanning(true);
      
      return () => {
        console.log('[VisionQRScanner] Tela perdeu foco - pausando scanner');
        setIsScanning(false);
      };
    }, [])
  );

  // Code Scanner
  const codeScanner = useCodeScanner({
    codeTypes: ['qr', 'ean-13'],
    onCodeScanned: (codes) => {
      if (!isScanning || codes.length === 0) return;
      
      const qrData = codes[0]?.value;
      if (qrData) {
        console.log('[VisionQRScanner] QR Code detectado:', qrData);
        setIsScanning(false); // Pausar scanner
        handleQRCodeScanned(qrData);
      }
    }
  });

  const handleQRCodeScanned = async (qrData: string) => {
    try {
      setIsLoading(true);
      const validationResult = await validationService.validateQRCode(qrData);
      
      if (validationResult.success) {
        const sessionData = await sessionService.createSession(serviceType);
        
        console.log('[VisionQRScanner] QR válido - navegando para FacialCapture');
        
        if (serviceType === 'CHECKIN') {
          navigation.replace('VisionFacialCapture', { 
            serviceType, 
            sessionId: sessionData.sessionId 
          });
        } else {
          navigation.navigate('Confirmation', {
            serviceType,
            guestName: validationResult.guestData.fullName,
            checkinDate: validationResult.reservationData.checkinDate,
            checkoutDate: validationResult.reservationData.checkoutDate,
            roomNumber: validationResult.reservationData.roomNumber,
            sessionId: sessionData.sessionId,
            reservationCode: qrData,
          });
        }
      } else {
        Alert.alert('QR Code Inválido', validationResult.message || 'Tente novamente.');
        setIsScanning(true);
      }
    } catch (error) {
      console.error('[VisionQRScanner] Erro:', error);
      Alert.alert('Erro', 'Falha na validação');
      setIsScanning(true);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCPF = (text: string) => {
    const numbers = text.replace(/\D/g, '');
    const limited = numbers.substring(0, 11);
    
    if (limited.length <= 3) return limited;
    if (limited.length <= 6) return `${limited.slice(0, 3)}.${limited.slice(3)}`;
    if (limited.length <= 9) return `${limited.slice(0, 3)}.${limited.slice(3, 6)}.${limited.slice(6)}`;
    return `${limited.slice(0, 3)}.${limited.slice(3, 6)}.${limited.slice(6, 9)}-${limited.slice(9)}`;
  };

  const handleManualSubmit = async () => {
    if (!reservationCode && !cpf) {
      Alert.alert('Atenção', 'Digite o código da reserva OU o CPF');
      return;
    }

    try {
      setIsLoading(true);
      const codeToValidate = cpf || reservationCode;
      const validationResult = await validationService.validateReservationCode(codeToValidate);
      
      if (validationResult.success && validationResult.reservationData) {
        const sessionData = await sessionService.createSession(serviceType);
        
        setShowManualInput(false);
        setReservationCode('');
        setCpf('');
        
        if (serviceType === 'CHECKIN') {
          navigation.replace('VisionFacialCapture', { 
            serviceType, 
            sessionId: sessionData.sessionId 
          });
        } else {
          navigation.navigate('Confirmation', {
            serviceType,
            guestName: validationResult.guestData.fullName,
            checkinDate: validationResult.reservationData.checkinDate,
            checkoutDate: validationResult.reservationData.checkoutDate,
            roomNumber: validationResult.reservationData.roomNumber,
            sessionId: sessionData.sessionId,
            reservationCode: validationResult.reservationData.id,
          });
        }
      } else {
        Alert.alert('Código Inválido', validationResult.message || 'Verifique os dados.');
      }
    } catch (error: any) {
      console.error('[VisionQRScanner] Erro:', error);
      Alert.alert('Erro', error.message || 'Falha na validação');
    } finally {
      setIsLoading(false);
    }
  };

  if (!hasPermission) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionText}>
            Permissão da câmera necessária para escanear QR codes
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
          {serviceType === 'CHECKIN' ? 'Check-In' : 'Check-Out'} - Escanear QR Code
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Camera */}
      <View style={[styles.cameraContainer, isLandscape && styles.cameraContainerLandscape]}>
        {isScanning ? (
          <Camera
            style={StyleSheet.absoluteFill}
            device={device}
            isActive={isScanning}
            codeScanner={codeScanner}
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }]}>
            <ActivityIndicator size="large" color="#FFD700" />
            <Text style={{ color: '#FFF', fontSize: 18, marginTop: 20 }}>
              Processando...
            </Text>
          </View>
        )}

        {/* QR Frame */}
        {isScanning && (
          <View style={styles.overlay}>
            <View style={styles.qrFrame} />
            <Text style={styles.instruction}>
              Posicione o QR Code dentro da moldura
            </Text>
          </View>
        )}
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.manualButton}
          onPress={() => setShowManualInput(true)}
          disabled={isLoading}
        >
          <Text style={styles.manualButtonText}>✍️ Entrada Manual</Text>
        </TouchableOpacity>
      </View>

      {/* Modal Entrada Manual */}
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
              onChangeText={(text) => setCpf(formatCPF(text))}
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
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.confirmButtonText}>Validar</Text>
                )}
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
  qrFrame: {
    width: 250,
    height: 250,
    borderWidth: 3,
    borderColor: '#00FF00',
    borderRadius: 20,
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
  manualButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#FFF',
  },
  manualButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFF',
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
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default VisionQRScannerScreen;





