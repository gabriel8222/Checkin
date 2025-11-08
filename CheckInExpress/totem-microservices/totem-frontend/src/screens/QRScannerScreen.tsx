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
} from 'react-native';
import { useNavigation, useRoute, RouteProp, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { RootStackParamList, ServiceType } from '../types';
import { validationService, sessionService, checkoutService } from '../services/api';
import { cameraManager } from '../utils/cameraManager';

type QRScannerScreenRouteProp = RouteProp<RootStackParamList, 'QRScanner'>;
type QRScannerScreenNavigationProp = StackNavigationProp<RootStackParamList, 'QRScanner'>;

const QRScannerScreen: React.FC = () => {
  const navigation = useNavigation<QRScannerScreenNavigationProp>();
  const route = useRoute<QRScannerScreenRouteProp>();
  const { serviceType } = route.params;

  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [showManualInput, setShowManualInput] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [reservationCode, setReservationCode] = useState('');
  const [cpf, setCpf] = useState('');
  const [isCameraActive, setIsCameraActive] = useState(true);
  const cameraRef = useRef<CameraView>(null);
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const isLandscape = dimensions.width > dimensions.height;

  useEffect(() => {
    getCameraPermissions();
    
    // Listener para mudanças de dimensão
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    
    return () => {
      subscription?.remove();
    };
  }, []);

  // Desmontar câmera quando a tela perde o foco
  useFocusEffect(
    React.useCallback(() => {
      console.log('[QRScanner] Tela ganhou foco - solicitando câmera QR');
      
      // Solicitar câmera ao manager
      cameraManager.requestCamera('QR').then((allowed) => {
        if (allowed) {
          console.log('[QRScanner] ✅ Câmera QR autorizada pelo manager');
          setIsCameraActive(true);
          setScanned(false);
        }
      });
      
      return () => {
        console.log('[QRScanner] 🔴 Tela perdeu foco - liberando câmera QR');
        setIsCameraActive(false);
        setScanned(false);
        cameraRef.current = null;
        
        // Liberar câmera no manager
        cameraManager.releaseCamera('QR');
        console.log('[QRScanner] ✅ Câmera QR completamente liberada');
      };
    }, [])
  );

  const getCameraPermissions = async () => {
    if (!permission?.granted) {
      await requestPermission();
    }
  };

  const handleBarCodeScanned = ({ type, data }: { type: string; data: string }) => {
    if (scanned) return;
    
    setScanned(true);
    console.log(`QR Code scanned: ${data}`);
    
    // Simular validação do QR Code
    // Aqui você integraria com o Validation Service
    validateQRCode(data);
  };

  const validateQRCode = async (qrData: string) => {
    try {
      // Validar QR Code com API real
      const validationResult = await validationService.validateQRCode(qrData);
      
      if (validationResult.success) {
        // Criar sessão
        const sessionData = await sessionService.createSession(serviceType);
        
        if (serviceType === 'CHECKIN') {
          // SOLUÇÃO: usar replace() para DESTRUIR QRScanner antes de criar FacialCapture
          console.log('[QRScanner] 🔄 QR válido - DESTRUINDO QRScanner e criando FacialCapture...');
          setTimeout(() => {
            navigation.replace('FacialCapture', { 
              serviceType, 
              sessionId: sessionData.sessionId 
            });
          }, 1000);
        } else {
          // Para checkout, buscar dados completos e ir para confirmação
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
        Alert.alert('QR Code Inválido', validationResult.message || 'O QR Code escaneado não é válido. Tente novamente.');
        setScanned(false);
      }
    } catch (error) {
      console.error('Erro na validação do QR Code:', error);
      Alert.alert('Erro', 'Falha na validação do QR Code. Verifique sua conexão.');
      setScanned(false);
    }
  };

  const handleManualInput = () => {
    setReservationCode('');
    setCpf('');
    setShowManualInput(true);
  };

  // Formatar CPF automaticamente (XXX.XXX.XXX-XX)
  const formatCPF = (text: string) => {
    // Remover tudo que não é número
    const numbers = text.replace(/\D/g, '');
    
    // Limitar a 11 dígitos
    const limited = numbers.substring(0, 11);
    
    // Aplicar formatação
    if (limited.length <= 3) {
      return limited;
    } else if (limited.length <= 6) {
      return `${limited.substring(0, 3)}.${limited.substring(3)}`;
    } else if (limited.length <= 9) {
      return `${limited.substring(0, 3)}.${limited.substring(3, 6)}.${limited.substring(6)}`;
    } else {
      return `${limited.substring(0, 3)}.${limited.substring(3, 6)}.${limited.substring(6, 9)}-${limited.substring(9)}`;
    }
  };

  const handleCpfChange = (text: string) => {
    const formatted = formatCPF(text);
    setCpf(formatted);
  };

  const handleManualSubmit = async () => {
    // Validar se pelo menos um campo foi preenchido
    if (!reservationCode.trim() && !cpf.trim()) {
      Alert.alert(
        'Campos Vazios',
        'Por favor, preencha o código de reserva ou o CPF para continuar.',
        [{ text: 'OK' }]
      );
      return;
    }
    
    try {
      console.log('[QRScanner] Validando entrada manual:', {
        reservationCode: reservationCode.trim(),
        cpf: cpf.trim(),
      });
      
      // Validar código de reserva com API REAL
      // Se tiver código, usa o código. Se não, busca por CPF
      const validationResult = await validationService.validateReservationCode(
        reservationCode.trim() || cpf.trim()
      );
      
      console.log('[QRScanner] Resultado da validação:', validationResult);
      
      if (validationResult.success && validationResult.reservationData) {
        // Criar sessão
        const sessionData = await sessionService.createSession(serviceType);
        
        setShowManualInput(false);
        setReservationCode('');
        setCpf('');
        
        if (serviceType === 'CHECKIN') {
          // SOLUÇÃO: usar replace() para DESTRUIR QRScanner antes de criar FacialCapture
          console.log('[QRScanner] 🔄 Código válido - DESTRUINDO QRScanner e criando FacialCapture...');
          setTimeout(() => {
            navigation.replace('FacialCapture', { 
              serviceType, 
              sessionId: sessionData.sessionId 
            });
          }, 1000);
        } else {
          // Para checkout, buscar dados completos e ir para confirmação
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
        // Exibir erro ao usuário
        Alert.alert(
          'Reserva Não Encontrada',
          validationResult.message || 'Não foi possível encontrar a reserva. Verifique os dados e tente novamente.',
          [{ text: 'OK' }]
        );
      }
    } catch (error: any) {
      console.error('[QRScanner] Erro na validação:', error);
      Alert.alert(
        'Erro de Conexão',
        'Não foi possível validar a reserva. Verifique sua conexão e tente novamente.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleScanAgain = () => {
    setScanned(false);
  };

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
        <Text style={[styles.headerTitle, isLandscape && styles.headerTitleLandscape]}>
          {serviceType === 'CHECKIN' ? 'Checkin' : 'Checkout'} - QR Code
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Camera View - Layout adaptável para landscape */}
      <View style={[styles.cameraContainer, isLandscape && styles.cameraContainerLandscape]}>
        {isCameraActive && permission?.granted ? (
          <CameraView
            key="qr-camera-instance" // Key único para forçar recriação
            ref={cameraRef}
            style={[styles.camera, isLandscape && styles.cameraLandscape]}
            facing="back"
            onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
            barcodeScannerSettings={{
              barcodeTypes: ["qr", "pdf417"],
            }}
          />
        ) : (
          <View style={[styles.camera, isLandscape && styles.cameraLandscape, { backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }]}>
            <Text style={{ color: '#FFF', fontSize: 18 }}>Câmera pausada</Text>
          </View>
        )}
        
        {/* Scanning Frame - Ajustado para landscape */}
        <View style={[styles.scanningFrame, isLandscape && styles.scanningFrameLandscape]} />
        
        {/* Help Button */}
        <View style={[styles.cameraControls, isLandscape && styles.cameraControlsLandscape]}>
          <TouchableOpacity style={styles.controlButton} onPress={handleHelp}>
            <Text style={styles.controlButtonText}>?</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Footer - Layout adaptável para landscape */}
      <View style={[styles.footer, isLandscape && styles.footerLandscape]}>
        <View style={[styles.footerButtons, isLandscape && styles.footerButtonsLandscape]}>
          <TouchableOpacity style={[styles.footerButton, isLandscape && styles.footerButtonLandscape]} onPress={handleScanAgain}>
            <View style={styles.buttonIconContainer}>
              <Text style={styles.footerButtonIcon}>↻</Text>
            </View>
            <Text style={[styles.footerButtonText, isLandscape && styles.footerButtonTextLandscape]}>Escanear Novamente</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.footerButton, isLandscape && styles.footerButtonLandscape]} onPress={handleManualInput}>
            <View style={styles.buttonIconContainer}>
              <Text style={styles.footerButtonIcon}>⌨</Text>
            </View>
            <Text style={[styles.footerButtonText, isLandscape && styles.footerButtonTextLandscape]}>Inserir Número da Reserva</Text>
          </TouchableOpacity>
        </View>
        
        <Text style={[styles.instructionText, isLandscape && styles.instructionTextLandscape]}>
          Escaneie o QR Code do {serviceType === 'CHECKIN' ? 'checkin' : 'checkout'} para continuar
        </Text>
        <Text style={[styles.instructionSubtext, isLandscape && styles.instructionSubtextLandscape]}>
          Ou digite o número da reserva manualmente
        </Text>
      </View>

      {/* Help Modal */}
      <Modal
        visible={showHelpModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowHelpModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.helpModalContent}>
            {/* Header */}
            <View style={styles.helpModalHeader}>
              <Text style={styles.helpModalTitle}>Como gerar o QR Code no app?</Text>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setShowHelpModal(false)}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Content */}
            <View style={styles.helpModalBody}>
              <View style={styles.helpStep}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>1</Text>
                </View>
                <Text style={styles.stepText}>Abra o aplicativo CheckIn Express no seu celular</Text>
              </View>

              <View style={styles.helpStep}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>2</Text>
                </View>
                <Text style={styles.stepText}>Faça login na sua conta</Text>
              </View>

              <View style={styles.helpStep}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>3</Text>
                </View>
                <Text style={styles.stepText}>Vá para "Minhas Reservas"</Text>
              </View>

              <View style={styles.helpStep}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>4</Text>
                </View>
                <Text style={styles.stepText}>Selecione sua reserva</Text>
              </View>

              <View style={styles.helpStep}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>5</Text>
                </View>
                <Text style={styles.stepText}>Toque em "Gerar QR Code"</Text>
              </View>

              <View style={styles.helpStep}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>6</Text>
                </View>
                <Text style={styles.stepText}>Escaneie o código na tela do totem</Text>
              </View>
            </View>

            {/* Footer */}
            <View style={styles.helpModalFooter}>
              <TouchableOpacity 
                style={styles.helpModalButton}
                onPress={() => setShowHelpModal(false)}
              >
                <Text style={styles.helpModalButtonText}>Entendi</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Error Modal */}
      <Modal
        visible={showErrorModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowErrorModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.customErrorModalContent}>
            <View style={styles.customErrorModalHeader}>
              <Text style={styles.customErrorModalTitle}>Erro</Text>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setShowErrorModal(false)}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.customErrorModalBody}>
              <Text style={styles.customErrorModalMessage}>Por favor, digite o número da reserva.</Text>
            </View>
            <View style={styles.customErrorModalFooter}>
              <TouchableOpacity 
                style={styles.customErrorModalButton}
                onPress={() => setShowErrorModal(false)}
              >
                <Text style={styles.customErrorModalButtonText}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Manual Input Modal */}
      <Modal
        visible={showManualInput}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Buscar Reserva</Text>
            <Text style={styles.modalSubtitle}>Preencha pelo menos um dos campos abaixo:</Text>
            
            {/* Campo de Código de Reserva */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Código da Reserva</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: A1B2C3D4 ou código completo"
                value={reservationCode}
                onChangeText={setReservationCode}
                autoCapitalize="characters"
                autoCorrect={false}
                placeholderTextColor="#999"
              />
            </View>

            {/* Divisor */}
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OU</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Campo de CPF */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>CPF do Hóspede</Text>
              <TextInput
                style={styles.input}
                placeholder="000.000.000-00"
                value={cpf}
                onChangeText={handleCpfChange}
                keyboardType="numeric"
                maxLength={14}
                autoCorrect={false}
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]} 
                onPress={() => {
                  setShowManualInput(false);
                  setReservationCode('');
                  setCpf('');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalButton, styles.submitButton]} 
                onPress={handleManualSubmit}
              >
                <Text style={styles.submitButtonText}>Buscar</Text>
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
  scanningFrame: {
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
  scanningFrameLandscape: {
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
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  footerLandscape: {
    paddingVertical: 15,
    paddingHorizontal: 30,
  },
  footerButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
    paddingHorizontal: 10,
  },
  footerButtonsLandscape: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
  },
  footerButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    marginHorizontal: 5,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    minHeight: 60,
  },
  footerButtonLandscape: {
    flex: 0,
    paddingVertical: 15,
    paddingHorizontal: 25,
    minWidth: 200,
  },
  footerButtonTextLandscape: {
    fontSize: 14,
  },
  buttonIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  footerButtonIcon: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  footerButtonText: {
    color: '#333333',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  instructionText: {
    color: '#FFFFFF',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 5,
  },
  instructionTextLandscape: {
    fontSize: 13,
    marginBottom: 3,
  },
  instructionSubtext: {
    color: '#FFFFFF',
    fontSize: 12,
    textAlign: 'center',
    opacity: 0.8,
  },
  instructionSubtextLandscape: {
    fontSize: 11,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 30,
    width: '85%',
    maxWidth: 450,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#FAFAFA',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 15,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E0E0E0',
  },
  dividerText: {
    marginHorizontal: 15,
    fontSize: 14,
    color: '#999999',
    fontWeight: '600',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  modalButton: {
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 20,
    minWidth: 100,
  },
  cancelButton: {
    backgroundColor: '#E0E0E0',
  },
  submitButton: {
    backgroundColor: '#FF6B35',
  },
  cancelButtonText: {
    color: '#666666',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  // Help Modal Styles
  helpModalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    width: '90%',
    maxWidth: 500,
    maxHeight: '85%',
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
  helpModalHeader: {
    backgroundColor: '#FF6B35',
    paddingVertical: 20,
    paddingHorizontal: 25,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  helpModalTitle: {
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
  helpModalBody: {
    padding: 25,
    maxHeight: 400,
  },
  helpStep: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  stepNumber: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    flexShrink: 0,
  },
  stepNumberText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  stepText: {
    fontSize: 16,
    color: '#333333',
    flex: 1,
    lineHeight: 24,
    paddingTop: 6,
  },
  helpModalFooter: {
    padding: 20,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    backgroundColor: '#FAFAFA',
  },
  helpModalButton: {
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
  helpModalButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  // Error Modal Styles
  customErrorModalContent: {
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
  customErrorModalHeader: {
    backgroundColor: '#FF6B35',
    paddingVertical: 20,
    paddingHorizontal: 25,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  customErrorModalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flex: 1,
    paddingRight: 10,
  },
  customErrorModalBody: {
    padding: 25,
  },
  customErrorModalMessage: {
    fontSize: 16,
    color: '#333333',
    lineHeight: 24,
    textAlign: 'center',
  },
  customErrorModalFooter: {
    padding: 20,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    backgroundColor: '#FAFAFA',
  },
  customErrorModalButton: {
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
  customErrorModalButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default QRScannerScreen;
