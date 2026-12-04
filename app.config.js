// app.config.js — substitui o antigo app.json.
//
// Por quê: app.config.js permite ler variáveis de ambiente (process.env)
// na hora do build, o que app.json (estático) não faz. Hoje nenhuma chave
// paga é lida aqui (ver docs/decisoes/ADR-01-mapas.md — o mapa usa o
// embed público do Google Maps, sem API key), mas se uma squad precisar
// de uma chave de build (ex.: Mapbox, Google Maps nativo) no futuro, o
// padrão já está pronto: ler de process.env.NOME_DA_CHAVE, nunca
// hardcoded, e configurar o mesmo nome como EAS Secret (ver README →
// seção "Build").

export default {
  expo: {
    name: "Clínica App",
    slug: "proj-clinica-squad",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "automatic",
    ios: {
      supportsTablet: true,
      buildNumber: "1",
      infoPlist: {
        NSCameraUsageDescription:
          "Usamos a câmera para tirar a foto de perfil de pacientes e médicos.",
        NSFaceIDUsageDescription:
          "Usamos Face ID para destravar seu login com mais rapidez.",
        NSLocationWhenInUseUsageDescription:
          "Usamos sua localização para calcular a distância e o tempo até a clínica.",
      },
    },
    android: {
      package: "com.clinicaapp.squad",
      versionCode: 1,
      permissions: [
        "CAMERA",
        "USE_BIOMETRIC",
        "USE_FINGERPRINT",
        "ACCESS_FINE_LOCATION",
        "ACCESS_COARSE_LOCATION",
      ],
    },
    web: {
      favicon: "./assets/favicon.png",
    },
    plugins: [
      [
        "expo-image-picker",
        {
          cameraPermission:
            "Usamos a câmera para tirar a foto de perfil de pacientes e médicos.",
        },
      ],
      [
        "expo-location",
        {
          locationWhenInUsePermission:
            "Usamos sua localização para calcular a distância e o tempo até a clínica.",
        },
      ],
      [
        "react-native-ble-plx",
        {
          isBackgroundEnabled: true,
          modes: ["peripheral", "central"],
          bluetoothAlwaysPermission: "Permitir que $(PRODUCT_NAME) use o Bluetooth",
        },
      ],
      ["expo-notifications", {}],
    ],
  },
};
