import { useMemo } from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList } from "react-native";

import { nomeMedico } from "../services/agenda";
import { obterConsultas } from "../services/agendaStore";
import { detectarConflitos } from "../services/processamento";

function formatarHorario(isoString) {
  const data = new Date(isoString);
  return data.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Tela do médico: visão somente leitura da própria agenda — sem botão de
// sincronizar ou cadastrar, isso é tarefa da recepção (AreaLogadaScreen).
export default function AgendaMedicoScreen({ medicoId, onSair }) {
  const consultas = useMemo(
    () => obterConsultas().filter((consulta) => consulta.medicoId === medicoId),
    [medicoId]
  );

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
        <Text style={styles.saudacao}>🩺 {nomeMedico(medicoId)}</Text>
        <Text style={styles.subtitulo}>{consultas.length} consultas na sua agenda</Text>
      </View>

      <FlatList
        style={styles.lista}
        data={consultas}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text style={styles.vazio}>Nenhuma consulta agendada para você.</Text>
        }
        renderItem={({ item }) => {
          const emConflito = idsEmConflito.has(item.id);
          return (
            <View style={[styles.itemAgenda, emConflito && styles.itemAgendaConflito]}>
              <Text style={styles.itemHorario}>{formatarHorario(item.inicio)}</Text>
              {emConflito && <Text style={styles.badgeConflito}>⚠ Conflito de horário</Text>}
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
  lista: { flex: 1 },
  vazio: { fontSize: 14, color: "#607D8B", textAlign: "center", marginTop: 40 },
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
  itemHorario: { fontSize: 15, fontWeight: "600", color: "#263238" },
  badgeConflito: { fontSize: 12, color: "#EF6C00", fontWeight: "600", marginTop: 4 },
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
