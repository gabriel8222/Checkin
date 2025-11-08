// Polyfill para evitar erros de propriedades não configuráveis
if (typeof global !== 'undefined') {
  // Previne redefinição de propriedades globais não configuráveis
  const originalDefineProperty = Object.defineProperty;
  Object.defineProperty = function(obj, prop, descriptor) {
    try {
      return originalDefineProperty.call(this, obj, prop, descriptor);
    } catch (error) {
      // Se a propriedade não é configurável, tenta apenas se não existir
      if (error.message && error.message.includes('not configurable')) {
        if (!(prop in obj)) {
          return originalDefineProperty.call(this, obj, prop, descriptor);
        }
        return obj; // Retorna o objeto sem modificar
      }
      throw error;
    }
  };
}

// IMPORTANTE: react-native-gesture-handler deve ser importado PRIMEIRO
import 'react-native-gesture-handler';
import { registerRootComponent } from 'expo';

import App from './App';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
