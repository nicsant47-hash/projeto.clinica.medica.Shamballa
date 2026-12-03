import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

import LocalizacaoClinica from "../components/LocalizacaoClinica";

export default function SobreClinicaScreen({ onVoltarParaLogin, onVerMapa }) {
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onVoltarParaLogin} style={styles.voltar}>
        <Text style={styles.voltarTexto}>‹ Voltar</Text>
      </TouchableOpacity>

      <Text style={styles.titulo}>Sobre a clínica</Text>

      <LocalizacaoClinica onVerMapa={onVerMapa} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 24, paddingTop: 50 },
  voltar: { marginBottom: 16 },
  voltarTexto: { color: "#1565C0", fontSize: 15, fontWeight: "600" },
  titulo: { fontSize: 22, fontWeight: "700", color: "#0D47A1", marginBottom: 24 },
});
