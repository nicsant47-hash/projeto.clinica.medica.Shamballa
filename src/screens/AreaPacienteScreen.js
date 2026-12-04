import { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput } from "react-native";

import LocalizacaoClinica from "../components/LocalizacaoClinica";
import { NOMES_MEDICOS } from "../services/agenda";
import { criarSolicitacao } from "../services/agendaStore";

// Tela do paciente: vê a localização da clínica e pode requisitar uma
// consulta. Sem backend de agenda ainda — a solicitação só confirma na
// hora (como o cadastro de médico), a clínica entra em contato depois.
export default function AreaPacienteScreen({ onSair, onVerMapa }) {
  const [medicoId, setMedicoId] = useState(Object.keys(NOMES_MEDICOS)[0]);
  const [horarioDesejado, setHorarioDesejado] = useState("");
  const [erro, setErro] = useState("");
  const [solicitada, setSolicitada] = useState(false);

  function handleSolicitar() {
    const solicitacao = criarSolicitacao({ medicoId, horario: horarioDesejado });

    if (!solicitacao) {
      setErro("Informe um horário válido, no formato DD/MM HH:MM, ex: 25/12 14:30");
      return;
    }
    setErro("");
    setSolicitada(true);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.conteudo}>
      <Text style={styles.titulo}>📍 Localização da clínica</Text>
      <LocalizacaoClinica onVerMapa={onVerMapa} />

      <Text style={[styles.titulo, styles.tituloSecao]}>🗓 Solicitar consulta</Text>

      {solicitada ? (
        <View style={styles.confirmacao}>
          <Text style={styles.confirmacaoTexto}>
            Solicitação enviada! A clínica vai confirmar o horário com você em breve.
          </Text>
          <TouchableOpacity style={styles.botaoSecundario} onPress={() => setSolicitada(false)}>
            <Text style={styles.textoBotaoSecundario}>Solicitar outra consulta</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <Text style={styles.label}>Médico</Text>
          <View style={styles.chips}>
            {Object.entries(NOMES_MEDICOS).map(([id, nome]) => (
              <TouchableOpacity
                key={id}
                style={[styles.chip, medicoId === id && styles.chipSelecionado]}
                onPress={() => setMedicoId(id)}
              >
                <Text style={[styles.chipTexto, medicoId === id && styles.chipTextoSelecionado]}>
                  {nome}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Horário desejado</Text>
          <TextInput
            style={styles.input}
            value={horarioDesejado}
            onChangeText={setHorarioDesejado}
            placeholder="DD/MM HH:MM"
            placeholderTextColor="#90A4AE"
          />
          {erro ? <Text style={styles.erro}>{erro}</Text> : null}

          <TouchableOpacity style={styles.botaoPrimario} onPress={handleSolicitar}>
            <Text style={styles.textoBotaoPrimario}>Solicitar consulta</Text>
          </TouchableOpacity>
        </>
      )}

      <TouchableOpacity style={styles.botaoSair} onPress={onSair}>
        <Text style={styles.textoBotaoSair}>Sair</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  conteudo: { padding: 20, paddingTop: 50, paddingBottom: 40 },
  titulo: { fontSize: 20, fontWeight: "700", color: "#0D47A1" },
  tituloSecao: { marginTop: 32, marginBottom: 4 },
  label: { fontSize: 13, color: "#455A64", marginTop: 16, marginBottom: 6 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: "#CFD8DC",
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  chipSelecionado: { backgroundColor: "#1565C0", borderColor: "#1565C0" },
  chipTexto: { fontSize: 13, color: "#455A64", fontWeight: "600" },
  chipTextoSelecionado: { color: "#fff" },
  input: {
    borderWidth: 1,
    borderColor: "#CFD8DC",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#263238",
  },
  erro: { color: "#D32F2F", fontSize: 12, marginTop: 4 },
  botaoPrimario: {
    backgroundColor: "#1565C0",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 16,
  },
  textoBotaoPrimario: { color: "#fff", fontWeight: "600", fontSize: 15 },
  confirmacao: {
    borderWidth: 1,
    borderColor: "#C8E6C9",
    backgroundColor: "#F1F8E9",
    borderRadius: 10,
    padding: 16,
    marginTop: 8,
  },
  confirmacaoTexto: { fontSize: 14, color: "#2E7D32", marginBottom: 12 },
  botaoSecundario: {
    borderWidth: 1.5,
    borderColor: "#1565C0",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  textoBotaoSecundario: { color: "#1565C0", fontWeight: "600", fontSize: 14 },
  botaoSair: {
    marginTop: 32,
    borderWidth: 1.5,
    borderColor: "#1565C0",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  textoBotaoSair: { color: "#1565C0", fontWeight: "600", fontSize: 15 },
});
