/**
 * Check-In Success Screen
 * Exibe mensagem de sucesso após check-in com dados personalizados
 */
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types';
import { printService } from '../services/api';

type CheckInSuccessRouteProp = RouteProp<RootStackParamList, 'CheckInSuccess'>;
type CheckInSuccessNavigationProp = StackNavigationProp<RootStackParamList, 'CheckInSuccess'>;

const CheckInSuccessScreen: React.FC = () => {
  const navigation = useNavigation<CheckInSuccessNavigationProp>();
  const route = useRoute<CheckInSuccessRouteProp>();
  
  const [isPrinting, setIsPrinting] = useState(true);
  const [printSuccess, setPrintSuccess] = useState(false);
  const [printError, setPrintError] = useState<string | null>(null);

  // Dados recebidos do check-in
  const checkInData = route.params?.checkInData;
  const guestName = checkInData?.guestName || 'Hóspede';
  const roomNumber = checkInData?.roomNumber || 'N/A';
  const hotelName = checkInData?.hotelName || 'Hotel';

  useEffect(() => {
    // Tentar imprimir cartão automaticamente
    if (checkInData?.cardPrintData) {
      printCard();
    } else {
      setIsPrinting(false);
    }

    // Auto-retornar para tela inicial após 15 segundos
    const timer = setTimeout(() => {
      handleFinish();
    }, 15000);

    return () => clearTimeout(timer);
  }, []);

  const printCard = async () => {
    try {
      console.log('[CheckInSuccess] Iniciando impressão do cartão...');
      setIsPrinting(true);

      // Simular impressão (você pode integrar com impressora real aqui)
      await new Promise(resolve => setTimeout(resolve, 3000));

      setPrintSuccess(true);
      setIsPrinting(false);
      
      console.log('[CheckInSuccess] Cartão impresso com sucesso');
    } catch (error) {
      console.error('[CheckInSuccess] Erro ao imprimir cartão:', error);
      setPrintError('Falha na impressão. Procure a recepção.');
      setIsPrinting(false);
    }
  };

  const handleFinish = () => {
    // Voltar para tela inicial
    navigation.reset({
      index: 0,
      routes: [{ name: 'Welcome' }],
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header com Logo */}
      <View style={styles.header}>
        <Image
          source={require('../../assets/Logo sem fundo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      {/* Conteúdo Principal */}
      <View style={styles.content}>
        {/* Ícone de Sucesso */}
        <View style={styles.successIconContainer}>
          <View style={styles.successIcon}>
            <Text style={styles.checkmark}>✓</Text>
          </View>
        </View>

        {/* Mensagem Personalizada */}
        <Text style={styles.mainMessage}>
          Olá {guestName}, seu check-in foi realizado com sucesso!
        </Text>

        {/* Informação do Quarto */}
        <View style={styles.roomInfoCard}>
          <Text style={styles.roomLabel}>Número do seu quarto</Text>
          <Text style={styles.roomNumber}>{roomNumber}</Text>
        </View>

        {/* Status de Impressão */}
        <View style={styles.printingSection}>
          {isPrinting && (
            <View style={styles.printingContainer}>
              <ActivityIndicator size="large" color="#FF6B35" />
              <Text style={styles.printingText}>
                Aguarde enquanto imprimo seu cartão de hospedagem...
              </Text>
            </View>
          )}

          {printSuccess && (
            <View style={styles.printSuccessContainer}>
              <Text style={styles.printSuccessIcon}>🎫</Text>
              <Text style={styles.printSuccessText}>
                Cartão de hospedagem impresso!
              </Text>
              <Text style={styles.printSuccessSubtext}>
                Retire seu cartão na bandeja da impressora
              </Text>
            </View>
          )}

          {printError && (
            <View style={styles.printErrorContainer}>
              <Text style={styles.printErrorIcon}>⚠️</Text>
              <Text style={styles.printErrorText}>{printError}</Text>
            </View>
          )}
        </View>

        {/* Informações Adicionais */}
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>Informações da Estadia</Text>
          <Text style={styles.infoText}>• Hotel: {hotelName}</Text>
          <Text style={styles.infoText}>
            • Check-in: {checkInData?.checkInDate ? new Date(checkInData.checkInDate).toLocaleDateString('pt-BR') : 'N/A'}
          </Text>
          <Text style={styles.infoText}>
            • Check-out: {checkInData?.checkOutDate ? new Date(checkInData.checkOutDate).toLocaleDateString('pt-BR') : 'N/A'}
          </Text>
        </View>

        {/* Mensagem Final */}
        <Text style={styles.welcomeMessage}>
          Tenha uma excelente estadia!
        </Text>
      </View>

      {/* Botão de Finalizar */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.finishButton}
          onPress={handleFinish}
        >
          <Text style={styles.finishButtonText}>Concluir</Text>
        </TouchableOpacity>
        <Text style={styles.autoReturnText}>
          Retornando automaticamente em alguns segundos...
        </Text>
      </View>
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
    alignItems: 'center',
  },
  logo: {
    width: 300,
    height: 80,
  },
  content: {
    flex: 1,
    paddingHorizontal: 40,
    paddingTop: 30,
    alignItems: 'center',
  },
  successIconContainer: {
    marginBottom: 30,
  },
  successIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  checkmark: {
    fontSize: 60,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  mainMessage: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 32,
  },
  roomInfoCard: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 25,
    marginBottom: 25,
    alignItems: 'center',
    width: '100%',
    borderWidth: 2,
    borderColor: '#FF6B35',
  },
  roomLabel: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 10,
  },
  roomNumber: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  printingSection: {
    width: '100%',
    marginBottom: 25,
  },
  printingContainer: {
    alignItems: 'center',
    padding: 20,
  },
  printingText: {
    fontSize: 16,
    color: '#666666',
    marginTop: 15,
    textAlign: 'center',
  },
  printSuccessContainer: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#E8F5E9',
    borderRadius: 12,
  },
  printSuccessIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  printSuccessText: {
    fontSize: 18,
    color: '#4CAF50',
    fontWeight: 'bold',
    marginBottom: 5,
  },
  printSuccessSubtext: {
    fontSize: 14,
    color: '#666666',
  },
  printErrorContainer: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFEBEE',
    borderRadius: 12,
  },
  printErrorIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  printErrorText: {
    fontSize: 16,
    color: '#F44336',
    textAlign: 'center',
  },
  infoBox: {
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    padding: 20,
    width: '100%',
    marginBottom: 20,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 8,
  },
  welcomeMessage: {
    fontSize: 18,
    color: '#FF6B35',
    fontWeight: '600',
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: 40,
    paddingBottom: 30,
  },
  finishButton: {
    backgroundColor: '#FF6B35',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 15,
  },
  finishButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  autoReturnText: {
    fontSize: 12,
    color: '#999999',
    textAlign: 'center',
  },
});

export default CheckInSuccessScreen;


