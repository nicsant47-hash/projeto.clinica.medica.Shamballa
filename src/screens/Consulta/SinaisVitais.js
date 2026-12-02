import { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";

import { criarServicoBle } from "../../services/bluetooth";

export default function SinaisVitais({ onVoltar }) {
  const [bpm, setBpm] = useState(null);
  const [bpmManual, setBpmManual] = useState("");
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    const servico = criarServicoBle();
    let parar = () => {};

    servico
      .conectar()
      .then(() => {
        parar = servico.observarFrequencia(setBpm);
      })
      .catch((erro) => {
        setAviso(erro.message || "Não foi possível conectar ao sensor. Use a entrada manual.");
      });

    return () => {
      parar();
      servico.desconectar();
    };
  }, []);

  function usarBpmManual() {
    const valor = Number(bpmManual);
    if (!valor || valor <= 0) {
      setAviso("Digite um valor de bpm válido.");
      return;
    }
    setAviso("");
    setBpm(valor);
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onVoltar} style={styles.voltar}>
        <Text style={styles.voltarTexto}>‹ Voltar</Text>
      </TouchableOpacity>

      <Text style={styles.titulo}>Sinais vitais</Text>
      <Text style={styles.avisoFixo}>
        Leitura simulada — sem hardware conectado
      </Text>

      <Text style={styles.bpm}>{bpm ?? "--"}</Text>
      <Text style={styles.bpmLabel}>bpm</Text>

      {aviso ? <Text style={styles.aviso}>{aviso}</Text> : null}

      <View style={styles.manual}>
        <Text style={styles.label}>Ou digite manualmente:</Text>
        <View style={styles.linhaManual}>
          <TextInput
            style={styles.input}
            value={bpmManual}
            onChangeText={setBpmManual}
            placeholder="Ex.: 75"
            placeholderTextColor="#90A4AE"
            keyboardType="numeric"
          />
          <TouchableOpacity style={styles.botaoManual} onPress={usarBpmManual}>
            <Text style={styles.textoBotaoManual}>Usar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 24, paddingTop: 50, alignItems: "center" },
  voltar: { alignSelf: "flex-start", marginBottom: 16 },
  voltarTexto: { color: "#1565C0", fontSize: 15, fontWeight: "600" },
  titulo: { fontSize: 22, fontWeight: "700", color: "#0D47A1" },
  avisoFixo: { color: "#EF6C00", fontSize: 12, marginTop: 8, textAlign: "center" },
  bpm: { fontSize: 64, fontWeight: "700", color: "#1565C0", marginTop: 32 },
  bpmLabel: { fontSize: 14, color: "#607D8B", marginBottom: 24 },
  aviso: { color: "#EF6C00", fontSize: 13, textAlign: "center", marginBottom: 12 },
  manual: { width: "100%", marginTop: 20 },
  label: { fontSize: 13, color: "#455A64", marginBottom: 6 },
  linhaManual: { flexDirection: "row", gap: 10 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#CFD8DC",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#263238",
  },
  botaoManual: {
    backgroundColor: "#1565C0",
    borderRadius: 10,
    paddingHorizontal: 18,
    justifyContent: "center",
  },
  textoBotaoManual: { color: "#fff", fontWeight: "600", fontSize: 15 },
});
