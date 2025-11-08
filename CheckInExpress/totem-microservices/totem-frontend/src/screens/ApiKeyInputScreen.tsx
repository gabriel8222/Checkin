import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  TextInput,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types';
import { hotelService } from '../services';

type ApiKeyInputNavigationProp = StackNavigationProp<RootStackParamList, 'ApiKeyInput'>;
type ApiKeyInputRouteProp = RouteProp<RootStackParamList, 'ApiKeyInput'>;

const ApiKeyInputScreen: React.FC = () => {
  const navigation = useNavigation<ApiKeyInputNavigationProp>();
  const route = useRoute<ApiKeyInputRouteProp>();
  const { hotel } = route.params;

  const [apiKey, setApiKey] = useState('');
  const [loading, setLoading] = useState(false);

  const handleBack = () => {
    navigation.goBack();
  };

  const handleContinue = async () => {
    if (apiKey.trim().length < 10) {
      Alert.alert('API Key Inválida', 'A API Key deve ter pelo menos 10 caracteres');
      return;
    }

    try {
      setLoading(true);

      // Valida a API Key
      const validation = await hotelService.validateApiKey(apiKey, hotel.id);

      if (!validation.valid) {
        Alert.alert('API Key Inválida', validation.message || 'A API Key fornecida não é válida para este hotel');
        return;
      }

      // Navega para tela de confirmação
      navigation.navigate('ConfigurationConfirm', {
        hotel,
        apiKey,
      });
    } catch (error) {
      console.error('[ApiKeyInput] Erro ao validar API Key:', error);
      Alert.alert('Erro', 'Não foi possível validar a API Key. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#FF6B35" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>CheckIn Express</Text>
          <Text style={styles.headerSubtitle}>Configuração do Totem</Text>
        </View>

        <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
          {/* Title */}
          <View style={styles.titleContainer}>
            <Text style={styles.stepText}>Passo 2 de 3</Text>
            <Text style={styles.title}>Insira a API Key</Text>
            <Text style={styles.subtitle}>
              Digite a API Key fornecida pelo portal do hotel
            </Text>
          </View>

          {/* Hotel Info */}
          <View style={styles.hotelInfoCard}>
            <View style={styles.hotelIcon}>
              <Text style={styles.hotelIconText}>
                {hotel.name.substring(0, 2).toUpperCase()}
              </Text>
            </View>
            <View style={styles.hotelDetails}>
              <Text style={styles.hotelLabel}>Hotel Selecionado:</Text>
              <Text style={styles.hotelName}>{hotel.name}</Text>
            </View>
          </View>

          {/* API Key Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>API Key *</Text>
            <TextInput
              style={styles.input}
              value={apiKey}
              onChangeText={setApiKey}
              placeholder="Ex: CHKEXP_001_ABC123XYZ"
              placeholderTextColor="#CCCCCC"
              autoCapitalize="characters"
              autoCorrect={false}
              autoFocus
              maxLength={50}
            />
            <Text style={styles.inputHint}>
              A API Key é uma chave de autenticação única fornecida pelo portal administrativo
            </Text>
          </View>

          {/* Info Box */}
          <View style={styles.infoBox}>
            <View style={styles.infoIcon}>
              <Text style={styles.infoIconText}>i</Text>
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Onde encontrar a API Key?</Text>
              <Text style={styles.infoText}>
                Acesse o portal administrativo do CheckIn Express, vá em{' '}
                <Text style={styles.infoBold}>Configurações → Hotéis → API Keys</Text> e copie a chave do seu hotel.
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
              style={[styles.continueButton, (loading || apiKey.length < 10) && styles.continueButtonDisabled]}
              onPress={handleContinue}
              disabled={loading || apiKey.length < 10}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.continueButtonText}>Continuar</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  keyboardAvoidingView: {
    flex: 1,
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
  hotelInfoCard: {
    flexDirection: 'row',
    backgroundColor: '#F8F8F8',
    borderRadius: 15,
    padding: 20,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  hotelIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  hotelIconText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  hotelDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  hotelLabel: {
    fontSize: 12,
    color: '#999999',
    marginBottom: 3,
  },
  hotelName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
  },
  inputContainer: {
    marginBottom: 30,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 10,
  },
  input: {
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 18,
    fontSize: 16,
    color: '#333333',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  inputHint: {
    fontSize: 12,
    color: '#999999',
    marginTop: 8,
    lineHeight: 18,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#E8F4FF',
    borderRadius: 12,
    padding: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  infoIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  infoIconText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 5,
  },
  infoText: {
    fontSize: 13,
    color: '#555555',
    lineHeight: 20,
  },
  infoBold: {
    fontWeight: 'bold',
    color: '#333333',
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
  continueButton: {
    flex: 2,
    backgroundColor: '#FF6B35',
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
  continueButtonDisabled: {
    backgroundColor: '#CCCCCC',
    elevation: 0,
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ApiKeyInputScreen;

