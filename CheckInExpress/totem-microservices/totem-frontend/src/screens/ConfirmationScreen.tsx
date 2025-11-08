import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  ActivityIndicator,
  Alert,
  Modal,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList, ServiceType, CheckoutData, ConsumptionItem } from '../types';
import { checkoutService, cardService, printService } from '../services/api';

type ConfirmationScreenRouteProp = RouteProp<RootStackParamList, 'Confirmation'>;
type ConfirmationScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Confirmation'>;

const ConfirmationScreen: React.FC = () => {
  const navigation = useNavigation<ConfirmationScreenNavigationProp>();
  const route = useRoute<ConfirmationScreenRouteProp>();
  const { 
    serviceType, 
    guestName, 
    checkinDate, 
    checkoutDate, 
    roomNumber,
    sessionId,
    reservationCode 
  } = route.params;

  const [isLoading, setIsLoading] = useState(false);
  const [checkoutData, setCheckoutData] = useState<CheckoutData | null>(null);
  const [cardEncoding, setCardEncoding] = useState(false);
  const [cardEncoded, setCardEncoded] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [showCardSuccessModal, setShowCardSuccessModal] = useState(false);

  const isCheckin = serviceType === 'CHECKIN';
  const successTitle = isCheckin ? 'CheckIn Realizado com Sucesso!' : 'Checkout Realizado com Sucesso!';
  const welcomeMessage = isCheckin ? 'Bem-vindo ao hotel!' : 'Obrigado pela estadia!';

  // Buscar dados do checkout quando a tela carregar
  useEffect(() => {
    if (!isCheckin && reservationCode) {
      loadCheckoutData();
    } else if (isCheckin) {
      // Para check-in, codificar cartão automaticamente
      encodeRoomKeyCard();
    }
  }, []);

  const loadCheckoutData = async () => {
    if (!reservationCode) return;

    setIsLoading(true);
    try {
      const data = await checkoutService.getCheckoutData(reservationCode, sessionId);
      setCheckoutData(data);
    } catch (error) {
      console.error('Erro ao buscar dados do checkout:', error);
      Alert.alert(
        'Erro',
        'Não foi possível carregar os dados do checkout. Tente novamente.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsLoading(false);
    }
  };

  const encodeRoomKeyCard = async () => {
    setCardEncoding(true);
    try {
      const result = await cardService.encodeRoomKeyCard(
        roomNumber,
        guestName,
        checkinDate,
        checkoutDate
      );

      if (result.success) {
        setCardEncoded(true);
        setShowCardSuccessModal(true);
      } else {
        Alert.alert('Erro', result.message || 'Falha ao codificar cartão.');
      }
    } catch (error) {
      console.error('Erro ao codificar cartão:', error);
      Alert.alert('Erro', 'Falha ao codificar o cartão de chave. Por favor, procure a recepção.');
    } finally {
      setCardEncoding(false);
    }
  };

  const handlePrintReceipt = async () => {
    if (!checkoutData) {
      Alert.alert('Erro', 'Dados do checkout não disponíveis.');
      return;
    }

    setPrinting(true);
    try {
      const result = await printService.printReceipt(checkoutData);
      
      if (result.success) {
        Alert.alert(
          'Nota Fiscal',
          'A nota fiscal foi impressa com sucesso!',
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert('Erro', result.message || 'Falha ao imprimir nota fiscal.');
      }
    } catch (error) {
      console.error('Erro ao imprimir nota:', error);
      Alert.alert('Erro', 'Falha ao imprimir a nota fiscal. Por favor, procure a recepção.');
    } finally {
      setPrinting(false);
    }
  };

  const handleFinish = () => {
    // Voltar para a tela inicial
    navigation.reset({
      index: 0,
      routes: [{ name: 'Welcome' }],
    });
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR');
  };

  const getCategoryIcon = (category: string) => {
    const icons: Record<string, string> = {
      room: '🛏️',
      restaurant: '🍽️',
      bar: '🍺',
      minibar: '🥤',
      laundry: '👔',
      service: '🔧',
      other: '📋',
    };
    return icons[category] || '📋';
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
          {isCheckin ? 'CheckIn Realizado' : 'Checkout Realizado'}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Main Content */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF6B35" />
          <Text style={styles.loadingText}>
            {isCheckin ? 'Codificando cartão...' : 'Carregando dados do checkout...'}
          </Text>
        </View>
      ) : (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Success Icon */}
          <View style={styles.successIconContainer}>
            <View style={styles.successIcon}>
              <Text style={styles.successIconText}>✓</Text>
            </View>
          </View>

          {/* Success Message */}
          <View style={styles.messageContainer}>
            <Text style={styles.successTitle}>{successTitle}</Text>
            <Text style={styles.welcomeMessage}>{welcomeMessage}</Text>
            
            {/* Status do cartão (check-in) */}
            {isCheckin && (
              <View style={styles.cardStatusContainer}>
                {cardEncoding ? (
                  <View style={styles.cardStatus}>
                    <ActivityIndicator size="small" color="#FF6B35" />
                    <Text style={styles.cardStatusText}>Codificando cartão...</Text>
                  </View>
                ) : cardEncoded ? (
                  <View style={styles.cardStatus}>
                    <Text style={styles.cardStatusIcon}>✅</Text>
                    <Text style={[styles.cardStatusText, styles.cardStatusSuccess]}>
                      Cartão codificado com sucesso!
                    </Text>
                  </View>
                ) : null}
              </View>
            )}
          </View>

          {/* Guest Information Card */}
          <View style={styles.infoCard}>
            <View style={styles.cardHeader}>
              <View style={styles.cardIcon}>
                <Text style={styles.cardIconText}>👤</Text>
              </View>
              <Text style={styles.cardTitle}>Informações do Hóspede</Text>
            </View>
            
            <View style={styles.infoContent}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Nome:</Text>
                <Text style={styles.infoValue}>{guestName}</Text>
              </View>
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>
                  {isCheckin ? 'Check-in:' : 'Check-out:'}
                </Text>
                <Text style={styles.infoValue}>
                  {formatDate(isCheckin ? checkinDate : checkoutDate)}
                </Text>
              </View>
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>
                  {isCheckin ? 'Check-out previsto:' : 'Check-in realizado:'}
                </Text>
                <Text style={styles.infoValue}>
                  {formatDate(isCheckin ? checkoutDate : checkinDate)}
                </Text>
              </View>
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Quarto:</Text>
                <Text style={styles.infoValue}>{roomNumber}</Text>
              </View>
              
              {reservationCode && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Reserva:</Text>
                  <Text style={styles.infoValue}>{reservationCode}</Text>
                </View>
              )}
            </View>
          </View>

          {/* Consumos e Custos (apenas checkout) */}
          {!isCheckin && checkoutData && (
            <>
              {/* Consumos Card */}
              <View style={styles.infoCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardIcon}>
                    <Text style={styles.cardIconText}>📋</Text>
                  </View>
                  <Text style={styles.cardTitle}>Consumos e Serviços</Text>
                </View>
                
                <View style={styles.infoContent}>
                  {checkoutData.items && checkoutData.items.length > 0 ? (
                    checkoutData.items.map((item: ConsumptionItem, index: number) => (
                      <View key={item.id || index} style={styles.consumptionItem}>
                        <View style={styles.consumptionItemHeader}>
                          <Text style={styles.consumptionIcon}>
                            {getCategoryIcon(item.category)}
                          </Text>
                          <View style={styles.consumptionItemInfo}>
                            <Text style={styles.consumptionDescription}>{item.description}</Text>
                            <Text style={styles.consumptionDetails}>
                              {item.quantity}x {formatCurrency(item.unitPrice)}
                            </Text>
                          </View>
                          <Text style={styles.consumptionTotal}>
                            {formatCurrency(item.totalPrice)}
                          </Text>
                        </View>
                        {item.date && (
                          <Text style={styles.consumptionDate}>
                            {formatDate(item.date)}
                          </Text>
                        )}
                      </View>
                    ))
                  ) : (
                    <Text style={styles.noItemsText}>Nenhum consumo registrado</Text>
                  )}
                </View>
              </View>

              {/* Resumo Financeiro Card */}
              <View style={styles.infoCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardIcon}>
                    <Text style={styles.cardIconText}>💰</Text>
                  </View>
                  <Text style={styles.cardTitle}>Resumo Financeiro</Text>
                </View>
                
                <View style={styles.infoContent}>
                  {checkoutData.summary && (
                    <>
                      <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Subtotal:</Text>
                        <Text style={styles.summaryValue}>
                          {formatCurrency(checkoutData.summary.subtotal)}
                        </Text>
                      </View>
                      
                      {checkoutData.summary.taxes > 0 && (
                        <View style={styles.summaryRow}>
                          <Text style={styles.summaryLabel}>Impostos:</Text>
                          <Text style={styles.summaryValue}>
                            {formatCurrency(checkoutData.summary.taxes)}
                          </Text>
                        </View>
                      )}
                      
                      {checkoutData.summary.fees > 0 && (
                        <View style={styles.summaryRow}>
                          <Text style={styles.summaryLabel}>Taxas:</Text>
                          <Text style={styles.summaryValue}>
                            {formatCurrency(checkoutData.summary.fees)}
                          </Text>
                        </View>
                      )}
                      
                      {checkoutData.summary.discounts > 0 && (
                        <View style={styles.summaryRow}>
                          <Text style={styles.summaryLabel}>Descontos:</Text>
                          <Text style={[styles.summaryValue, styles.discountValue]}>
                            -{formatCurrency(checkoutData.summary.discounts)}
                          </Text>
                        </View>
                      )}
                      
                      <View style={[styles.summaryRow, styles.totalRow]}>
                        <Text style={styles.totalLabel}>TOTAL:</Text>
                        <Text style={styles.totalValue}>
                          {formatCurrency(checkoutData.summary.total)}
                        </Text>
                      </View>
                    </>
                  )}
                </View>
              </View>
            </>
          )}
        </ScrollView>
      )}

      {/* Footer */}
      <View style={styles.footer}>
        {/* Botão de imprimir nota (apenas checkout) */}
        {!isCheckin && checkoutData && (
          <TouchableOpacity 
            style={[styles.actionButton, styles.printButton]} 
            onPress={handlePrintReceipt}
            disabled={printing}
          >
            {printing ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.actionButtonIcon}>🖨️</Text>
                <Text style={styles.actionButtonText}>Imprimir Nota Fiscal</Text>
              </>
            )}
          </TouchableOpacity>
        )}

        <TouchableOpacity 
          style={styles.finishButton} 
          onPress={handleFinish}
        >
          <Text style={styles.finishButtonText}>Finalizar</Text>
        </TouchableOpacity>
        <Text style={styles.footerText}>Sistema de CheckIn Automatizado</Text>
      </View>

      {/* Card Success Modal */}
      <Modal
        visible={showCardSuccessModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowCardSuccessModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.customModalContent}>
            <View style={styles.customModalHeader}>
              <Text style={styles.customModalTitle}>Cartão Codificado</Text>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setShowCardSuccessModal(false)}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.customModalBody}>
              <View style={styles.successIconContainer}>
                <Text style={styles.successIcon}>✓</Text>
              </View>
              <Text style={styles.customModalMessage}>
                O cartão de chave do quarto foi codificado com sucesso!
              </Text>
            </View>
            <View style={styles.customModalFooter}>
              <TouchableOpacity 
                style={styles.customModalButton}
                onPress={() => setShowCardSuccessModal(false)}
              >
                <Text style={styles.customModalButtonText}>OK</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666666',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  successIconContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  successIcon: {
    width: 60,
    height: 60,
    backgroundColor: '#4CAF50',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FF6B35',
  },
  successIconText: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 'bold',
  },
  messageContainer: {
    alignItems: 'center',
    marginBottom: 25,
  },
  successTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
    textAlign: 'center',
    marginBottom: 8,
  },
  welcomeMessage: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
  },
  cardStatusContainer: {
    marginTop: 15,
    alignItems: 'center',
  },
  cardStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  cardStatusIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  cardStatusText: {
    fontSize: 14,
    color: '#666666',
  },
  cardStatusSuccess: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#FF6B35',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  cardIcon: {
    width: 30,
    height: 30,
    backgroundColor: '#FF6B35',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  cardIconText: {
    fontSize: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    flex: 1,
  },
  infoContent: {
    padding: 10,
    paddingTop: 8,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 5,
    alignItems: 'flex-start',
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666666',
    width: 90,
    marginRight: 8,
  },
  infoValue: {
    fontSize: 12,
    color: '#333333',
    flex: 1,
  },
  consumptionItem: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  consumptionItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  consumptionIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  consumptionItemInfo: {
    flex: 1,
  },
  consumptionDescription: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 4,
  },
  consumptionDetails: {
    fontSize: 12,
    color: '#666666',
  },
  consumptionTotal: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  consumptionDate: {
    fontSize: 11,
    color: '#999999',
    marginTop: 4,
    marginLeft: 30,
  },
  noItemsText: {
    fontSize: 14,
    color: '#999999',
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 10,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666666',
  },
  summaryValue: {
    fontSize: 14,
    color: '#333333',
    fontWeight: '600',
  },
  discountValue: {
    color: '#4CAF50',
  },
  totalRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  footer: {
    backgroundColor: '#FF6B35',
    paddingVertical: 15,
    paddingHorizontal: 40,
    alignItems: 'center',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 20,
    marginBottom: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    minWidth: 200,
  },
  printButton: {
    backgroundColor: '#4CAF50',
  },
  actionButtonIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  finishButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 50,
    borderRadius: 20,
    marginBottom: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  finishButtonText: {
    color: '#FF6B35',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footerText: {
    color: '#FFFFFF',
    fontSize: 12,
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
    alignItems: 'center',
  },
  successIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  successIcon: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: 'bold',
  },
  customModalMessage: {
    fontSize: 16,
    color: '#333333',
    lineHeight: 24,
    textAlign: 'center',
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

export default ConfirmationScreen;
