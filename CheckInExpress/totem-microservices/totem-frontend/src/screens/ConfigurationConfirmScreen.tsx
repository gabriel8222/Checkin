import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Alert,
  ScrollView,
  Platform,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types';
import { useTotemConfig } from '../contexts';
import { configService, storageService } from '../services';

type ConfigurationConfirmNavigationProp = StackNavigationProp<RootStackParamList, 'ConfigurationConfirm'>;
type ConfigurationConfirmRouteProp = RouteProp<RootStackParamList, 'ConfigurationConfirm'>;

const ConfigurationConfirmScreen: React.FC = () => {
  const navigation = useNavigation<ConfigurationConfirmNavigationProp>();
  const route = useRoute<ConfigurationConfirmRouteProp>();
  const { hotel, apiKey } = route.params;
  const { configureTotem } = useTotemConfig();

  const [loading, setLoading] = useState(false);
  const [totemId, setTotemId] = useState<string>('');

  React.useEffect(() => {
    loadTotemId();
  }, []);

  const loadTotemId = async () => {
    const id = await storageService.getOrGenerateTotemId();
    setTotemId(id);
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const handleConfirm = async () => {
    try {
      setLoading(true);

      // Configura o totem
      await configureTotem(hotel, apiKey);

      Alert.alert(
        'Configuração Concluída!',
        `O totem foi configurado com sucesso para o hotel ${hotel.name}. O aplicativo será reiniciado.`,
        [
          {
            text: 'OK',
            onPress: () => {
              // Navega para a tela principal
              navigation.reset({
                index: 0,
                routes: [{ name: 'Welcome' }],
              });
            },
          },
        ]
      );
    } catch (error) {
      console.error('[ConfigurationConfirm] Erro ao configurar totem:', error);
      Alert.alert('Erro', 'Não foi possível concluir a configuração. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#FF6B35" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>CheckIn Express</Text>
        <Text style={styles.headerSubtitle}>Configuração do Totem</Text>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Title */}
        <View style={styles.titleContainer}>
          <Text style={styles.stepText}>Passo 3 de 3</Text>
          <Text style={styles.title}>Confirme a Configuração</Text>
          <Text style={styles.subtitle}>
            Revise os dados antes de finalizar
          </Text>
        </View>

        {/* Success Icon */}
        <View style={styles.successIconContainer}>
          <View style={styles.successIcon}>
            <Text style={styles.successIconText}>✓</Text>
          </View>
        </View>

        {/* Configuration Details */}
        <View style={styles.detailsCard}>
          <Text style={styles.detailsTitle}>Detalhes da Configuração</Text>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>ID do Totem:</Text>
            <Text style={styles.detailValue}>{totemId || 'Gerando...'}</Text>
          </View>

          <View style={styles.separator} />

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Hotel:</Text>
            <Text style={styles.detailValue}>{hotel.name}</Text>
          </View>

          <View style={styles.separator} />

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Hotel ID:</Text>
            <Text style={styles.detailValue}>{hotel.id}</Text>
          </View>

          {hotel.address && (
            <>
              <View style={styles.separator} />
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Endereço:</Text>
                <Text style={styles.detailValue} numberOfLines={2}>{hotel.address}</Text>
              </View>
            </>
          )}

          <View style={styles.separator} />

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>API Key:</Text>
            <Text style={styles.detailValueSecret}>
              {apiKey.substring(0, 15)}...
            </Text>
          </View>
        </View>

        {/* Warning Box */}
        <View style={styles.warningBox}>
          <View style={styles.warningIcon}>
            <Text style={styles.warningIconText}>⚠</Text>
          </View>
          <View style={styles.warningContent}>
            <Text style={styles.warningTitle}>Importante</Text>
            <Text style={styles.warningText}>
              Após confirmar, o totem ficará vinculado a este hotel. Para alterar a configuração, será necessário fazer um reset manual.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBack}
            disabled={loading}
          >
            <Text style={styles.backButtonText}>Voltar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.confirmButton, loading && styles.confirmButtonDisabled]}
            onPress={handleConfirm}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.confirmButtonText}>Confirmar e Finalizar</Text>
            )}
          </TouchableOpacity>
        </View>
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
    paddingHorizontal: 20,
    alignItems: 'center',
    paddingTop: 40,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: '#FFFFFF',
    fontSize: 14,
    marginTop: 5,
    opacity: 0.9,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  titleContainer: {
    paddingVertical: 30,
    alignItems: 'center',
  },
  stepText: {
    fontSize: 14,
    color: '#FF6B35',
    fontWeight: '600',
    marginBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
  },
  successIconContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  successIconText: {
    fontSize: 48,
    color: '#FFFFFF',
  },
  detailsCard: {
    backgroundColor: '#F8F8F8',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  detailsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666666',
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    flex: 2,
    textAlign: 'right',
  },
  detailValueSecret: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    flex: 2,
    textAlign: 'right',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  separator: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 5,
  },
  warningBox: {
    flexDirection: 'row',
    backgroundColor: '#FFF3E0',
    borderRadius: 12,
    padding: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  warningIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FF9800',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  warningIconText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  warningContent: {
    flex: 1,
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#F57C00',
    marginBottom: 5,
  },
  warningText: {
    fontSize: 13,
    color: '#555555',
    lineHeight: 20,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 30,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 15,
  },
  backButton: {
    flex: 1,
    backgroundColor: '#F8F8F8',
    paddingVertical: 18,
    borderRadius: 25,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  backButtonText: {
    color: '#666666',
    fontSize: 16,
    fontWeight: 'bold',
  },
  confirmButton: {
    flex: 2,
    backgroundColor: '#4CAF50',
    paddingVertical: 18,
    borderRadius: 25,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  confirmButtonDisabled: {
    backgroundColor: '#CCCCCC',
    elevation: 0,
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666666',
  },
});

export default ConfigurationConfirmScreen;

