import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  TextInput,
  Alert,
  Image,
  Modal,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList, ServiceType } from '../types';

type ManualInputScreenRouteProp = RouteProp<RootStackParamList, 'ManualInput'>;
type ManualInputScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ManualInput'>;

const ManualInputScreen: React.FC = () => {
  const navigation = useNavigation<ManualInputScreenNavigationProp>();
  const route = useRoute<ManualInputScreenRouteProp>();
  const { serviceType } = route.params;

  const [reservationCode, setReservationCode] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  const handleValidate = async () => {
    if (!reservationCode.trim()) {
      setShowErrorModal(true);
      return;
    }

    setIsValidating(true);

    try {
      // Simular validação da reserva
      // const response = await validationService.validateReservationCode(reservationCode);
      
      // Por enquanto, simular sucesso após 2 segundos
      setTimeout(() => {
        setIsValidating(false);
        
        if (serviceType === 'CHECKIN') {
          navigation.navigate('FacialOrientation', { 
            serviceType, 
            sessionId: 'session_123' 
          });
        } else {
          // Para checkout, pular direto para confirmação
          navigation.navigate('Confirmation', {
            serviceType,
            sessionData: {
              id: 'session_123',
              totemId: 'TOTEM_01',
              operationType: serviceType,
              status: 'COMPLETED',
              reservationCode: reservationCode,
              startedAt: new Date().toISOString(),
              expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
              completedAt: new Date().toISOString(),
              guestData: {
                id: 'guest_123',
                fullName: 'João Silva Santos',
                email: 'joao@email.com',
                phone: '+55 11 99999-9999',
                checkInDate: '2024-01-15',
                checkOutDate: '2024-01-18',
                roomNumber: '205',
                reservationCode: reservationCode,
              },
              hotelData: {
                id: 'hotel_123',
                name: 'Hotel CheckIn Express',
                address: 'Rua das Flores, 123',
                phone: '+55 11 3333-4444',
                email: 'contato@hotelexpress.com',
              },
              qrValidated: false,
              facialValidated: serviceType === 'CHECKIN',
            }
          });
        }
      }, 2000);
    } catch (error) {
      console.error('Erro ao validar reserva:', error);
      Alert.alert('Erro', 'Reserva não encontrada. Verifique o número e tente novamente.');
      setIsValidating(false);
    }
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const handleClear = () => {
    setReservationCode('');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#FF6B35" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {serviceType === 'CHECKIN' ? 'Checkin' : 'Checkout'} - Reserva Manual
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        {/* Logo */}
        <View style={styles.logoContainer}>
          <Image
            source={require('../../assets/Logo sem fundo.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </View>

        {/* Title and Instructions */}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>
            {serviceType === 'CHECKIN' ? 'CheckIn Express' : 'Checkout Express'}
          </Text>
          <Text style={styles.subtitle}>Validação Manual</Text>
          <Text style={styles.instruction}>
            Digite o número da sua reserva para continuar:
          </Text>
        </View>

        {/* Input Card */}
        <View style={styles.inputCard}>
          <View style={styles.inputHeader}>
            <View style={styles.inputIcon}>
              <Text style={styles.inputIconText}>⌨️</Text>
            </View>
            <Text style={styles.inputTitle}>Número da Reserva</Text>
          </View>
          
          <TextInput
            style={styles.textInput}
            placeholder="Digite o número da reserva"
            value={reservationCode}
            onChangeText={setReservationCode}
            autoCapitalize="characters"
            autoCorrect={false}
            editable={!isValidating}
            maxLength={20}
          />
          
          {reservationCode.length > 0 && (
            <TouchableOpacity style={styles.clearButton} onPress={handleClear}>
              <Text style={styles.clearButtonText}>Limpar</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Help Button */}
        <TouchableOpacity style={styles.helpButton} onPress={() => {
          setShowHelpModal(true);
        }}>
          <View style={styles.helpIcon}>
            <Text style={styles.helpIconText}>i</Text>
          </View>
          <Text style={styles.helpText}>Onde encontrar o número da reserva?</Text>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.validateButton, isValidating && styles.validateButtonDisabled]} 
          onPress={handleValidate}
          disabled={isValidating || !reservationCode.trim()}
        >
          <Text style={styles.validateButtonText}>
            {isValidating ? 'Validando...' : 'Validar Reserva'}
          </Text>
        </TouchableOpacity>
        <Text style={styles.footerText}>Sistema de CheckIn Automatizado</Text>
      </View>

      {/* Error Modal */}
      <Modal
        visible={showErrorModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowErrorModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.customModalContent}>
            <View style={styles.customModalHeader}>
              <Text style={styles.customModalTitle}>Erro</Text>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setShowErrorModal(false)}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.customModalBody}>
              <Text style={styles.customModalMessage}>Por favor, digite o número da reserva.</Text>
            </View>
            <View style={styles.customModalFooter}>
              <TouchableOpacity 
                style={styles.customModalButton}
                onPress={() => setShowErrorModal(false)}
              >
                <Text style={styles.customModalButtonText}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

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
              <Text style={styles.customModalTitle}>Onde encontrar o número da reserva?</Text>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setShowHelpModal(false)}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.customModalBody}>
              <View style={styles.helpListItem}>
                <View style={styles.helpListBullet} />
                <Text style={styles.helpListText}>Email de confirmação</Text>
              </View>
              <View style={styles.helpListItem}>
                <View style={styles.helpListBullet} />
                <Text style={styles.helpListText}>Aplicativo móvel</Text>
              </View>
              <View style={styles.helpListItem}>
                <View style={styles.helpListBullet} />
                <Text style={styles.helpListText}>Documentos de viagem</Text>
              </View>
              <View style={styles.helpListItem}>
                <View style={styles.helpListBullet} />
                <Text style={styles.helpListText}>Comprovante de reserva</Text>
              </View>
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
    backgroundColor: '#FFFFFF',
  },
  header: {
    backgroundColor: '#FF6B35',
    paddingVertical: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  content: {
    flex: 1,
    paddingHorizontal: 40,
    paddingTop: 40,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  logoImage: {
    width: 250,
    height: 100,
    maxWidth: '90%',
    backgroundColor: 'transparent',
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 15,
  },
  instruction: {
    fontSize: 16,
    color: '#333333',
    textAlign: 'center',
    lineHeight: 22,
  },
  inputCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    marginBottom: 30,
    borderLeftWidth: 5,
    borderLeftColor: '#FF6B35',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  inputHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  inputIcon: {
    width: 40,
    height: 40,
    backgroundColor: '#FF6B35',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  inputIconText: {
    fontSize: 20,
  },
  inputTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    flex: 1,
  },
  textInput: {
    fontSize: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    margin: 20,
    marginTop: 15,
    textAlign: 'center',
    letterSpacing: 2,
  },
  clearButton: {
    alignSelf: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginRight: 20,
    marginBottom: 20,
  },
  clearButtonText: {
    color: '#FF6B35',
    fontSize: 16,
    fontWeight: 'bold',
  },
  helpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 15,
    borderRadius: 10,
    marginBottom: 30,
  },
  helpIcon: {
    width: 30,
    height: 30,
    backgroundColor: '#FF6B35',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  helpIconText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  helpText: {
    color: '#333333',
    fontSize: 16,
    flex: 1,
  },
  footer: {
    backgroundColor: '#FF6B35',
    paddingVertical: 25,
    paddingHorizontal: 40,
    alignItems: 'center',
  },
  validateButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 15,
    paddingHorizontal: 60,
    borderRadius: 25,
    marginBottom: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  validateButtonDisabled: {
    opacity: 0.6,
  },
  validateButtonText: {
    color: '#FF6B35',
    fontSize: 18,
    fontWeight: 'bold',
  },
  footerText: {
    color: '#FFFFFF',
    fontSize: 14,
    opacity: 0.9,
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
    textAlign: 'center',
  },
  helpListItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  helpListBullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF6B35',
    marginRight: 12,
    marginTop: 6,
  },
  helpListText: {
    fontSize: 16,
    color: '#333333',
    flex: 1,
    lineHeight: 24,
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

export default ManualInputScreen;
