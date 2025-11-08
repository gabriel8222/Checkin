import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList, ServiceType } from '../types';

type ServiceSelectionScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ServiceSelection'>;

const ServiceSelectionScreen: React.FC = () => {
  const navigation = useNavigation<ServiceSelectionScreenNavigationProp>();

  const handleServiceSelect = (serviceType: ServiceType) => {
    navigation.navigate('VisionQRScanner', { serviceType });
  };

  const handleBack = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#FF6B35" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Escolha o Serviço</Text>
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

        {/* Title and Subtitle */}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Escolha o Serviço</Text>
          <Text style={styles.subtitle}>
            Selecione o tipo de operação que deseja realizar
          </Text>
        </View>

        {/* Service Buttons */}
        <View style={styles.buttonsContainer}>
          {/* Check-in Button */}
          <TouchableOpacity 
            style={styles.serviceButton} 
            onPress={() => handleServiceSelect('CHECKIN')}
          >
            <View style={styles.serviceButtonContent}>
              <View style={styles.serviceIcon}>
                <View style={styles.checkinIcon} />
              </View>
              <View style={styles.serviceTextContainer}>
                <Text style={styles.serviceTitle}>Check-in</Text>
                <Text style={styles.serviceSubtitle}>Realizar entrada no hotel</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </View>
          </TouchableOpacity>

          {/* Check-out Button */}
          <TouchableOpacity 
            style={styles.serviceButton} 
            onPress={() => handleServiceSelect('CHECKOUT')}
          >
            <View style={styles.serviceButtonContent}>
              <View style={styles.serviceIcon}>
                <View style={styles.checkoutIcon} />
              </View>
              <View style={styles.serviceTextContainer}>
                <Text style={styles.serviceTitle}>Check-out</Text>
                <Text style={styles.serviceSubtitle}>Realizar saída do hotel</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.footerLine} />
        <Text style={styles.footerText}>Sistema de validação automatizada</Text>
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
    marginBottom: 30,
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  logoImage: {
    width: 380,
    height: 150,
    maxWidth: '95%',
    backgroundColor: 'transparent',
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 40,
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
    lineHeight: 22,
  },
  buttonsContainer: {
    gap: 20,
  },
  serviceButton: {
    backgroundColor: '#FF6B35',
    borderRadius: 12,
    padding: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  serviceButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  serviceIcon: {
    width: 50,
    height: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  checkinIcon: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    borderRadius: 4,
    position: 'relative',
  },
  checkoutIcon: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    borderRadius: 4,
    position: 'relative',
  },
  serviceTextContainer: {
    flex: 1,
  },
  serviceTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  serviceSubtitle: {
    color: '#FFFFFF',
    fontSize: 14,
    opacity: 0.9,
  },
  chevron: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  footer: {
    paddingHorizontal: 40,
    paddingBottom: 40,
    alignItems: 'center',
  },
  footerLine: {
    width: '100%',
    height: 1,
    backgroundColor: '#E0E0E0',
    marginBottom: 15,
  },
  footerText: {
    color: '#666666',
    fontSize: 14,
  },
});

export default ServiceSelectionScreen;
