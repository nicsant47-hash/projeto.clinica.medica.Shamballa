import { useMemo } from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList } from "react-native";

import { gerarConsultasSimuladas, nomeMedico } from "../services/agenda";
import { detectarConflitos } from "../services/processamento";

const QUANTIDADE_AGENDA = 200;

function formatarHorario(isoString) {
  const data = new Date(isoString);
  return data.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Tela pós-login: mostra a agenda de consultas (hoje simulada — ver
// src/services/agenda.js) com destaque para conflitos de horário, e dá
// acesso à sincronização de agenda já implementada em SincronizacaoScreen.
export default function AreaLogadaScreen({ viaBiometria, onIrParaSincronizacao, onSair }) {
  const consultas = useMemo(() => {
    const geradas = gerarConsultasSimuladas(QUANTIDADE_AGENDA);
    return [...geradas].sort((a, b) => new Date(a.inicio) - new Date(b.inicio));
  }, []);

  const idsEmConflito = useMemo(() => {
    const conflitos = detectarConflitos(consultas);
    const ids = new Set();
    conflitos.forEach(([a, b]) => {
      ids.add(a.id);
      ids.add(b.id);
    });
    return ids;
  }, [consultas]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.saudacao}>
          {viaBiometria ? "🔓" : "✅"} Minha agenda
        </Text>
        <Text style={styles.subtitulo}>{consultas.length} consultas</Text>
      </View>

      <TouchableOpacity style={styles.botaoSincronizar} onPress={onIrParaSincronizacao}>
        <Text style={styles.textoBotaoSincronizar}>🔄 Sincronizar agenda</Text>
      </TouchableOpacity>

      <FlatList
        style={styles.lista}
        data={consultas}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const emConflito = idsEmConflito.has(item.id);
          return (
            <View style={[styles.itemAgenda, emConflito && styles.itemAgendaConflito]}>
              <View style={styles.itemLinha}>
                <Text style={styles.itemHorario}>{formatarHorario(item.inicio)}</Text>
                {emConflito && <Text style={styles.badgeConflito}>⚠ Conflito</Text>}
              </View>
              <Text style={styles.itemMedico}>{nomeMedico(item.medicoId)}</Text>
            </View>
          );
        }}
      />

      <TouchableOpacity style={styles.botaoSair} onPress={onSair}>
        <Text style={styles.textoBotaoSair}>Sair</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 20 },
  header: { marginTop: 8, marginBottom: 12 },
  saudacao: { fontSize: 20, fontWeight: "700", color: "#0D47A1" },
  subtitulo: { fontSize: 13, color: "#607D8B", marginTop: 2 },
  botaoSincronizar: {
    backgroundColor: "#1565C0",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    marginBottom: 12,
  },
  textoBotaoSincronizar: { color: "#fff", fontWeight: "600", fontSize: 15 },
  lista: { flex: 1 },
  itemAgenda: {
    borderWidth: 1,
    borderColor: "#ECEFF1",
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    backgroundColor: "#FAFAFA",
  },
  itemAgendaConflito: {
    borderColor: "#FFCC80",
    backgroundColor: "#FFF8E1",
  },
  itemLinha: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  itemHorario: { fontSize: 15, fontWeight: "600", color: "#263238" },
  badgeConflito: { fontSize: 12, color: "#EF6C00", fontWeight: "600" },
  itemMedico: { fontSize: 13, color: "#607D8B", marginTop: 2 },
  botaoSair: {
    marginTop: 12,
    borderWidth: 1.5,
    borderColor: "#1565C0",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  textoBotaoSair: { color: "#1565C0", fontWeight: "600", fontSize: 15 },
});
