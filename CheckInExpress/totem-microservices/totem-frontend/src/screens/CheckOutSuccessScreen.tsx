/**
 * Check-Out Success Screen
 * Exibe dados financeiros e conclusão do check-out
 */
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types';
import { printService } from '../services/api';

type CheckOutSuccessRouteProp = RouteProp<RootStackParamList, 'CheckOutSuccess'>;
type CheckOutSuccessNavigationProp = StackNavigationProp<RootStackParamList, 'CheckOutSuccess'>;

const CheckOutSuccessScreen: React.FC = () => {
  const navigation = useNavigation<CheckOutSuccessNavigationProp>();
  const route = useRoute<CheckOutSuccessRouteProp>();
  
  const [isPrinting, setIsPrinting] = useState(false);
  const [printSuccess, setPrintSuccess] = useState(false);

  // Dados recebidos do check-out
  const checkOutData = route.params?.checkOutData;
  const guestName = checkOutData?.guestName || 'Hóspede';
  const roomNumber = checkOutData?.roomNumber || 'N/A';
  const totalAmount = checkOutData?.totalAmount || 0;
  const accommodationCost = checkOutData?.accommodationCost || 0;
  const consumptionCost = checkOutData?.consumptionCost || 0;
  const printInvoice = route.params?.printInvoice || false;

  useEffect(() => {
    // Se solicitou impressão de nota, imprimir automaticamente
    if (printInvoice && checkOutData?.invoiceData) {
      handlePrintInvoice();
    }

    // Auto-retornar para tela inicial após 20 segundos
    const timer = setTimeout(() => {
      handleFinish();
    }, 20000);

    return () => clearTimeout(timer);
  }, []);

  const handlePrintInvoice = async () => {
    try {
      setIsPrinting(true);
      console.log('[CheckOutSuccess] Imprimindo nota fiscal...');

      await printService.printReceipt(checkOutData.invoiceData);

      setPrintSuccess(true);
      setIsPrinting(false);
    } catch (error) {
      console.error('[CheckOutSuccess] Erro ao imprimir:', error);
      setIsPrinting(false);
    }
  };

  const handleFinish = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'Welcome' }],
    });
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Image
            source={require('../../assets/Logo sem fundo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        {/* Success Icon */}
        <View style={styles.successIconContainer}>
          <View style={styles.successIcon}>
            <Text style={styles.checkmark}>✓</Text>
          </View>
        </View>

        {/* Mensagem Principal */}
        <Text style={styles.mainMessage}>
          Check-out Realizado com Sucesso!
        </Text>

        <Text style={styles.subMessage}>
          Obrigado pela estadia, {guestName}!
        </Text>

        {/* Resumo Financeiro */}
        <View style={styles.financialCard}>
          <Text style={styles.financialTitle}>Resumo Financeiro</Text>
          
          <View style={styles.divider} />
          
          <View style={styles.financialRow}>
            <Text style={styles.financialLabel}>Hospedagem</Text>
            <Text style={styles.financialValue}>
              {formatCurrency(accommodationCost)}
            </Text>
          </View>

          {consumptionCost > 0 && (
            <View style={styles.financialRow}>
              <Text style={styles.financialLabel}>Consumação</Text>
              <Text style={styles.financialValue}>
                {formatCurrency(consumptionCost)}
              </Text>
            </View>
          )}
          
          <View style={styles.divider} />
          
          <View style={styles.financialRow}>
            <Text style={styles.totalLabel}>TOTAL</Text>
            <Text style={styles.totalValue}>
              {formatCurrency(totalAmount)}
            </Text>
          </View>
        </View>

        {/* Informação de Pagamento */}
        <View style={styles.paymentInfoCard}>
          <Text style={styles.paymentIcon}>💳</Text>
          <Text style={styles.paymentTitle}>Forma de Pagamento</Text>
          <Text style={styles.paymentText}>
            Você será cobrado automaticamente no meio de pagamento cadastrado no aplicativo.
          </Text>
          <Text style={styles.paymentSubtext}>
            A cobrança será processada nas próximas 24 horas.
          </Text>
        </View>

        {/* Status de Impressão */}
        {printInvoice && (
          <View style={styles.printSection}>
            {isPrinting && (
              <View style={styles.printingContainer}>
                <ActivityIndicator size="large" color="#FF6B35" />
                <Text style={styles.printingText}>
                  Imprimindo sua nota fiscal...
                </Text>
              </View>
            )}

            {printSuccess && (
              <View style={styles.printSuccessContainer}>
                <Text style={styles.printSuccessIcon}>📄</Text>
                <Text style={styles.printSuccessText}>
                  Nota fiscal impressa com sucesso!
                </Text>
                <Text style={styles.printSuccessSubtext}>
                  Retire na bandeja da impressora
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Botão de Finalizar */}
        <TouchableOpacity
          style={styles.finishButton}
          onPress={handleFinish}
        >
          <Text style={styles.finishButtonText}>Finalizar</Text>
        </TouchableOpacity>

        <Text style={styles.autoReturnText}>
          Retornando automaticamente em alguns segundos...
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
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
  successIconContainer: {
    alignItems: 'center',
    marginVertical: 30,
  },
  successIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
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
    marginBottom: 10,
    paddingHorizontal: 20,
  },
  subMessage: {
    fontSize: 18,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 30,
  },
  financialCard: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 25,
    marginHorizontal: 20,
    marginBottom: 20,
    width: '90%',
    elevation: 2,
  },
  financialTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 15,
    textAlign: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: '#DDDDDD',
    marginVertical: 12,
  },
  financialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 8,
  },
  financialLabel: {
    fontSize: 16,
    color: '#666666',
  },
  financialValue: {
    fontSize: 16,
    color: '#333333',
    fontWeight: '600',
  },
  totalLabel: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  paymentInfoCard: {
    backgroundColor: '#FFF3E0',
    borderRadius: 12,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    width: '90%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFB74D',
  },
  paymentIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  paymentTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 10,
  },
  paymentText: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 20,
  },
  paymentSubtext: {
    fontSize: 12,
    color: '#999999',
    textAlign: 'center',
  },
  printSection: {
    width: '90%',
    marginBottom: 20,
  },
  printingContainer: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
  },
  printingText: {
    fontSize: 14,
    color: '#666666',
    marginTop: 10,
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
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  printSuccessSubtext: {
    fontSize: 12,
    color: '#666666',
    marginTop: 5,
  },
  infoBox: {
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    padding: 15,
    width: '90%',
    marginBottom: 20,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 13,
    color: '#666666',
    marginBottom: 5,
  },
  welcomeMessage: {
    fontSize: 18,
    color: '#FF6B35',
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 20,
  },
  finishButton: {
    backgroundColor: '#FF6B35',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 10,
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
    marginTop: 15,
  },
});

export default CheckOutSuccessScreen;

