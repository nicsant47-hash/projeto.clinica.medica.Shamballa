import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { WebView } from "react-native-webview";

import { gerarHtmlMapa } from "../services/mapaHtml";

export default function MapaClinicaScreen({ coordenadas, onVoltar }) {
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onVoltar} style={styles.voltar}>
        <Text style={styles.voltarTexto}>‹ Voltar</Text>
      </TouchableOpacity>

      {coordenadas ? (
        <WebView
          originWhitelist={["*"]}
          source={{
            html: gerarHtmlMapa(coordenadas.latitude, coordenadas.longitude, "Clínica App"),
          }}
          style={styles.webview}
        />
      ) : (
        <Text style={styles.aviso}>Coordenadas ainda não disponíveis.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  voltar: {
    position: "absolute",
    top: 50,
    left: 16,
    zIndex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    elevation: 4,
  },
  voltarTexto: { color: "#1565C0", fontSize: 15, fontWeight: "600" },
  webview: { flex: 1 },
  aviso: { flex: 1, textAlign: "center", marginTop: 100, color: "#EF6C00", fontSize: 14 },
});
