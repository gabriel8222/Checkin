// Metro configuration aligned with React Native 0.81+
// Learn more: https://reactnative.dev/docs/metro
const { getDefaultConfig } = require('@react-native/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Resolve problemas de propriedades não configuráveis
config.resolver = {
  ...config.resolver,
  unstable_enablePackageExports: false,
  resolveRequest: (context, moduleName, platform) => {
    // Evita problemas com módulos que tentam redefinir propriedades
    if (moduleName.includes('react-native-gesture-handler')) {
      return context.resolveRequest(context, moduleName, platform);
    }
    return context.resolveRequest(context, moduleName, platform);
  },
};

// Configurações para melhor compatibilidade
config.transformer = {
  ...config.transformer,
  unstable_allowRequireContext: false,
  getTransformOptions: async () => ({
    transform: {
      experimentalImportSupport: false,
      inlineRequires: true,
    },
  }),
};

// Desabilita minificação em desenvolvimento para melhor debugging
config.transformer.minifierConfig = {
  keep_classnames: true,
  keep_fnames: true,
  mangle: {
    keep_classnames: true,
    keep_fnames: true,
  },
};

module.exports = config;

