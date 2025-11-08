// Tela de carregamento durante inicialização
import React, { useEffect } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, Image } from 'react-native';

interface LoadingScreenProps {
  message?: string;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ 
  message = 'Carregando...' 
}) => {
  useEffect(() => {
    console.log('[LoadingScreen] Exibindo tela de carregamento');
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Logo */}
        <View style={styles.logoContainer}>
          <Image
            source={require('../../assets/Logo sem fundo.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </View>

        {/* Indicador de carregamento */}
        <ActivityIndicator 
          size="large" 
          color="#007AFF" 
          style={styles.loader}
        />

        {/* Mensagem */}
        <Text style={styles.message}>{message}</Text>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Inicializando sistema...
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  logoContainer: {
    marginBottom: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  logoImage: {
    width: 250,
    height: 100,
    maxWidth: '90%',
    backgroundColor: 'transparent',
  },
  loader: {
    marginVertical: 30,
  },
  message: {
    fontSize: 16,
    color: '#666666',
    marginTop: 20,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  footer: {
    paddingBottom: 40,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#999999',
  },
});

export default LoadingScreen;

