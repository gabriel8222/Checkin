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
import { RootStackParamList } from '../types';

type WelcomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Welcome'>;

const WelcomeScreen: React.FC = () => {
  const navigation = useNavigation<WelcomeScreenNavigationProp>();

  const handleStart = () => {
    navigation.navigate('ServiceSelection');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#FF6B35" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          <Text style={styles.headerTitleWhite}>CHECK</Text>
          <Text style={styles.headerTitleOrange}>IN</Text>
          <Text style={styles.headerTitleWhite}> EXPRESS</Text>
        </Text>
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

        {/* Welcome Message */}
        <View style={styles.welcomeContainer}>
          <Text style={styles.welcomeText}>Bem-vindo ao</Text>
          <Text style={styles.welcomeTitle}>
            <Text style={styles.welcomeTitleGray}>CHECK</Text>
            <Text style={styles.welcomeTitleOrange}>IN</Text>
            <Text style={styles.welcomeTitleGray}> EXPRESS</Text>
          </Text>
        </View>

        {/* Instructions */}
        <View style={styles.instructionsContainer}>
          <Text style={styles.instructionText}>Totem de Validação Automatizada</Text>
          <Text style={styles.instructionSubtext}>Toque no botão abaixo para começar</Text>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.startButton} onPress={handleStart}>
          <Text style={styles.startButtonText}>Iniciar</Text>
        </TouchableOpacity>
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
    paddingVertical: 30,
    paddingHorizontal: 20,
    alignItems: 'center',
    paddingTop: 50,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  headerTitleWhite: {
    color: '#000000',
  },
  headerTitleOrange: {
    color: '#000000',
    fontWeight: '900',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: 20,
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
  welcomeContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  welcomeText: {
    fontSize: 18,
    color: '#666666',
    marginBottom: 10,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  welcomeTitleGray: {
    color: '#333333',
  },
  welcomeTitleOrange: {
    color: '#FF6B35',
  },
  instructionsContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  instructionText: {
    fontSize: 16,
    color: '#333333',
    marginBottom: 5,
  },
  instructionSubtext: {
    fontSize: 14,
    color: '#666666',
  },
  footer: {
    paddingHorizontal: 40,
    paddingBottom: 40,
    paddingTop: 10,
    alignItems: 'center',
  },
  startButton: {
    backgroundColor: '#FF6B35',
    paddingVertical: 15,
    paddingHorizontal: 60,
    borderRadius: 25,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default WelcomeScreen;
