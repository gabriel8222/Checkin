import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { RootStackParamList } from '../types';
import { useAppInitialization } from '../hooks';

// Screens
import LoadingScreen from '../screens/LoadingScreen';
import HotelSelectionScreen from '../screens/HotelSelectionScreen';
import ApiKeyInputScreen from '../screens/ApiKeyInputScreen';
import ConfigurationConfirmScreen from '../screens/ConfigurationConfirmScreen';
import WelcomeScreen from '../screens/WelcomeScreen';
import ServiceSelectionScreen from '../screens/ServiceSelectionScreen';
import QRScannerScreen from '../screens/QRScannerScreen';
import VisionQRScannerScreen from '../screens/VisionQRScannerScreen';
import VisionFacialCaptureScreen from '../screens/VisionFacialCaptureScreen';
import UnifiedCameraScreen from '../screens/UnifiedCameraScreen';
import FacialOrientationScreen from '../screens/FacialOrientationScreen';
import FacialCaptureScreen from '../screens/FacialCaptureScreen';
import ConfirmationScreen from '../screens/ConfirmationScreen';
import ManualInputScreen from '../screens/ManualInputScreen';
import CheckInSuccessScreen from '../screens/CheckInSuccessScreen';
import CheckOutSuccessScreen from '../screens/CheckOutSuccessScreen';

const Stack = createStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  const { isInitializing, isConfigured, error, config } = useAppInitialization();
  const [initialRoute, setInitialRoute] = useState<keyof RootStackParamList>('Welcome');

  useEffect(() => {
    if (!isInitializing) {
      // Define a rota inicial baseada no status de configuração
      if (isConfigured) {
        console.log('[AppNavigator] Totem configurado - indo para Welcome');
        console.log('[AppNavigator] Hotel:', config?.hotelName);
        console.log('[AppNavigator] Totem ID:', config?.totemId);
        setInitialRoute('Welcome');
      } else {
        console.log('[AppNavigator] Totem NÃO configurado - indo para HotelSelection');
        setInitialRoute('HotelSelection');
      }
    }
  }, [isInitializing, isConfigured, config]);

  // Exibe tela de carregamento durante inicialização
  if (isInitializing) {
    return (
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Loading" component={LoadingScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    );
  }

  // Exibe erro se houver
  if (error) {
    console.error('[AppNavigator] Erro na inicialização:', error);
    // TODO: Criar tela de erro
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={initialRoute}
        screenOptions={{
          headerShown: false,
          gestureEnabled: false,
          cardStyle: { backgroundColor: '#FFFFFF' },
        }}
      >
        <Stack.Screen 
          name="HotelSelection" 
          component={HotelSelectionScreen}
          options={{
            gestureEnabled: false,
          }}
        />
        <Stack.Screen 
          name="ApiKeyInput" 
          component={ApiKeyInputScreen}
          options={{
            gestureEnabled: true,
          }}
        />
        <Stack.Screen 
          name="ConfigurationConfirm" 
          component={ConfigurationConfirmScreen}
          options={{
            gestureEnabled: true,
          }}
        />
        <Stack.Screen 
          name="Welcome" 
          component={WelcomeScreen}
          options={{
            gestureEnabled: false,
          }}
        />
        <Stack.Screen 
          name="ServiceSelection" 
          component={ServiceSelectionScreen}
          options={{
            gestureEnabled: true,
          }}
        />
        <Stack.Screen 
          name="QRScanner" 
          component={QRScannerScreen}
          options={{
            gestureEnabled: true,
          }}
        />
        <Stack.Screen 
          name="VisionQRScanner" 
          component={VisionQRScannerScreen}
          options={{
            gestureEnabled: false,
          }}
        />
        <Stack.Screen 
          name="VisionFacialCapture" 
          component={VisionFacialCaptureScreen}
          options={{
            gestureEnabled: false,
          }}
        />
        <Stack.Screen 
          name="UnifiedCamera" 
          component={UnifiedCameraScreen}
          options={{
            gestureEnabled: false, // Desabilita gestos para evitar bugs
          }}
        />
        <Stack.Screen 
          name="FacialOrientation" 
          component={FacialOrientationScreen}
          options={{
            gestureEnabled: true,
          }}
        />
        <Stack.Screen 
          name="FacialCapture" 
          component={FacialCaptureScreen}
          options={{
            gestureEnabled: true,
          }}
        />
        <Stack.Screen 
          name="Confirmation" 
          component={ConfirmationScreen}
          options={{
            gestureEnabled: true,
          }}
        />
        <Stack.Screen 
          name="ManualInput" 
          component={ManualInputScreen}
          options={{
            gestureEnabled: true,
          }}
        />
        <Stack.Screen 
          name="CheckInSuccess" 
          component={CheckInSuccessScreen}
          options={{
            gestureEnabled: false,
          }}
        />
        <Stack.Screen 
          name="CheckOutSuccess" 
          component={CheckOutSuccessScreen}
          options={{
            gestureEnabled: false,
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
