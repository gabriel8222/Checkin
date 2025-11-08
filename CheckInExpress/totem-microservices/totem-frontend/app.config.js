// Configuração do Expo para compatibilidade com Android 7.1.2 (API 25)
module.exports = {
  expo: {
    name: "totem-frontend",
    slug: "totem-frontend",
    version: "1.0.0",
    orientation: "default",
    icon: "./assets/icon.png",
    userInterfaceStyle: "light",
    splash: {
      image: "./assets/splash-icon.png",
      resizeMode: "contain",
      backgroundColor: "#ffffff"
    },
    ios: {
      supportsTablet: true
    },
    android: {
      package: "com.checkinexpress.totem",
      versionCode: 1,
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#ffffff"
      },
      edgeToEdgeEnabled: false
    },
    web: {
      favicon: "./assets/favicon.png"
    },
    extra: {
      apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL || "http://localhost:8000",
      sessionServiceUrl: process.env.EXPO_PUBLIC_SESSION_SERVICE_URL || "http://localhost:8000",
      websocketUrl: process.env.EXPO_PUBLIC_WEBSOCKET_URL || "http://localhost:8000"
    },
    plugins: [
      // Plugin para garantir configurações corretas do Android
      [
        "expo-build-properties",
        {
          android: {
            minSdkVersion: 25,
            compileSdkVersion: 35,
            targetSdkVersion: 35,
            buildToolsVersion: "35.0.0",
            ndkVersion: "27.1.12297006"
          }
        }
      ],
      // React Native Vision Camera - câmera robusta
      [
        "react-native-vision-camera",
        {
          cameraPermissionText: "$(PRODUCT_NAME) precisa de acesso à câmera para escanear QR codes e reconhecimento facial.",
          enableCodeScanner: true
        }
      ]
    ]
  }
};

