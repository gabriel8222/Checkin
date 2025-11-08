import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList, ServiceType } from '../types';

type FacialOrientationScreenRouteProp = RouteProp<RootStackParamList, 'FacialOrientation'>;
type FacialOrientationScreenNavigationProp = StackNavigationProp<RootStackParamList, 'FacialOrientation'>;

const FacialOrientationScreen: React.FC = () => {
  const navigation = useNavigation<FacialOrientationScreenNavigationProp>();
  const route = useRoute<FacialOrientationScreenRouteProp>();
  const { serviceType, sessionId } = route.params;

  const handleStartCapture = () => {
    navigation.navigate('FacialCapture', { serviceType, sessionId });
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
        <Text style={styles.headerTitle}>Checkin Express</Text>
        <View style={styles.headerSpacer} />
      </View>
      
      {/* Subtitle */}
      <View style={styles.subtitleContainer}>
        <Text style={styles.subtitle}>Reconhecimento Facial</Text>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        {/* Modal Card */}
        <View style={styles.modalCard}>

          {/* Face Icon */}
          <View style={styles.faceIconContainer}>
            <View style={styles.faceIcon}>
              <View style={styles.faceOutline} />
            </View>
          </View>

          {/* Main Instruction */}
          <Text style={styles.mainInstruction}>
            Posicione seu rosto na área indicada
          </Text>

          {/* Instructions List */}
          <View style={styles.instructionsList}>
            <View style={styles.instructionItem}>
              <View style={styles.bulletPoint} />
              <Text style={styles.instructionText}>
                Mantenha o rosto limpo e visível
              </Text>
            </View>
            <View style={styles.instructionItem}>
              <View style={styles.bulletPoint} />
              <Text style={styles.instructionText}>
                Evite óculos escuros e chapéus
              </Text>
            </View>
            <View style={styles.instructionItem}>
              <View style={styles.bulletPoint} />
              <Text style={styles.instructionText}>
                Mantenha uma boa iluminação
              </Text>
            </View>
            <View style={styles.instructionItem}>
              <View style={styles.bulletPoint} />
              <Text style={styles.instructionText}>
                Não se mova durante a captura
              </Text>
            </View>
          </View>
          
          {/* Capture Button */}
          <TouchableOpacity style={styles.captureButton} onPress={handleStartCapture}>
            <View style={styles.captureButtonIcon}>
              <Text style={styles.captureButtonIconText}>📷</Text>
            </View>
            <Text style={styles.captureButtonText}>Toque para capturar</Text>
          </TouchableOpacity>
        </View>
      </View>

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
  subtitleContainer: {
    backgroundColor: '#FF6B35',
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  subtitle: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.9,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    width: '90%',
    maxWidth: 350,
    alignItems: 'center',
    marginBottom: 20,
  },
  appTitleContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  appTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 5,
  },
  appSubtitle: {
    fontSize: 16,
    color: '#666666',
  },
  faceIconContainer: {
    marginBottom: 20,
  },
  faceIcon: {
    width: 100,
    height: 100,
    backgroundColor: '#FF6B35',
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  faceOutline: {
    width: 50,
    height: 50,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    borderRadius: 25,
  },
  mainInstruction: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    textAlign: 'center',
    marginBottom: 20,
  },
  instructionsList: {
    width: '100%',
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  bulletPoint: {
    width: 6,
    height: 6,
    backgroundColor: '#333333',
    borderRadius: 3,
    marginRight: 15,
  },
  instructionText: {
    fontSize: 14,
    color: '#666666',
    flex: 1,
  },
  bottomInstructions: {
    alignItems: 'center',
  },
  bottomInstructionText: {
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 10,
  },
  bottomInstructionSubtext: {
    fontSize: 14,
    color: '#FFFFFF',
    textAlign: 'center',
    opacity: 0.8,
    lineHeight: 20,
  },
  captureButton: {
    alignItems: 'center',
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 25,
    backgroundColor: '#FF6B35',
    borderRadius: 25,
    alignSelf: 'center',
  },
  captureButtonIcon: {
    width: 40,
    height: 40,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  captureButtonIconText: {
    fontSize: 16,
  },
  captureButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default FacialOrientationScreen;
