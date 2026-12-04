import { useMemo, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList, TextInput, Alert } from "react-native";

import { nomeMedico, NOMES_MEDICOS } from "../services/agenda";
import {
  obterConsultas,
  adicionarConsulta,
  editarConsulta,
  excluirConsulta,
  obterSolicitacoesPendentes,
  aceitarSolicitacao,
} from "../services/agendaStore";
import { detectarConflitos } from "../services/processamento";

function paraCampoHorario(isoString) {
  const data = new Date(isoString);
  const dia = String(data.getDate()).padStart(2, "0");
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const hora = String(data.getHours()).padStart(2, "0");
  const minuto = String(data.getMinutes()).padStart(2, "0");
  return `${dia}/${mes} ${hora}:${minuto}`;
}

function formatarHorario(isoString) {
  const data = new Date(isoString);
  return data.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Tela da recepção: gerencia a agenda de consultas (fonte única em
// src/services/agendaStore.js, compartilhada com médico/paciente/
// sincronização) com destaque para conflitos de horário, permite
// cadastrar uma nova consulta, aceitar solicitações de pacientes, e dá
// acesso à sincronização já implementada em SincronizacaoScreen.
export default function AreaLogadaScreen({
  onIrParaSincronizacao,
  onAbrirSinaisVitais,
  onAbrirConfirmarConsulta,
  onSair,
}) {
  const [consultas, setConsultas] = useState(() => obterConsultas());
  const [solicitacoes, setSolicitacoes] = useState(() => obterSolicitacoesPendentes());
  const [mostrarForm, setMostrarForm] = useState(false);
  const [medicoNovaConsulta, setMedicoNovaConsulta] = useState(Object.keys(NOMES_MEDICOS)[0]);
  const [horarioNovaConsulta, setHorarioNovaConsulta] = useState("");
  const [erroForm, setErroForm] = useState("");
  const [consultaEditandoId, setConsultaEditandoId] = useState(null);

  const idsEmConflito = useMemo(() => {
    const conflitos = detectarConflitos(consultas);
    const ids = new Set();
    conflitos.forEach(([a, b]) => {
      ids.add(a.id);
      ids.add(b.id);
    });
    return ids;
  }, [consultas]);

  function handleAdicionarConsulta() {
    const consulta = consultaEditandoId
      ? editarConsulta(consultaEditandoId, {
          medicoId: medicoNovaConsulta,
          horario: horarioNovaConsulta,
        })
      : adicionarConsulta({
          medicoId: medicoNovaConsulta,
          horario: horarioNovaConsulta,
        });

    if (!consulta) {
      setErroForm("Use o formato DD/MM HH:MM, ex: 25/12 14:30");
      return;
    }

    setConsultas(obterConsultas());
    setHorarioNovaConsulta("");
    setErroForm("");
    setMostrarForm(false);
    setConsultaEditandoId(null);
  }

  function handleIniciarEdicao(consulta) {
    setConsultaEditandoId(consulta.id);
    setMedicoNovaConsulta(consulta.medicoId);
    setHorarioNovaConsulta(paraCampoHorario(consulta.inicio));
    setErroForm("");
    setMostrarForm(true);
  }

  function handleCancelarForm() {
    setMostrarForm(false);
    setConsultaEditandoId(null);
    setHorarioNovaConsulta("");
    setErroForm("");
  }

  function handleExcluirConsulta(id) {
    Alert.alert("Excluir consulta", "Tem certeza que deseja excluir esta consulta?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: () => {
          excluirConsulta(id);
          setConsultas(obterConsultas());
          if (consultaEditandoId === id) handleCancelarForm();
        },
      },
    ]);
  }

  function handleAceitarSolicitacao(id) {
    aceitarSolicitacao(id);
    setConsultas(obterConsultas());
    setSolicitacoes(obterSolicitacoesPendentes());
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.saudacao}>📋 Agenda da clínica</Text>
        <Text style={styles.subtitulo}>{consultas.length} consultas</Text>
      </View>

      {solicitacoes.length > 0 && (
        <View style={styles.blocoSolicitacoes}>
          <Text style={styles.tituloSolicitacoes}>
            🔔 {solicitacoes.length} solicitação(ões) de paciente
          </Text>
          {solicitacoes.map((solicitacao) => (
            <View key={solicitacao.id} style={styles.itemSolicitacao}>
              <View>
                <Text style={styles.itemSolicitacaoTexto}>
                  {nomeMedico(solicitacao.medicoId)} — {solicitacao.horario}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.botaoAceitar}
                onPress={() => handleAceitarSolicitacao(solicitacao.id)}
              >
                <Text style={styles.textoBotaoAceitar}>Aceitar</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      <View style={styles.linhaBotoes}>
        <TouchableOpacity
          style={[styles.botaoSecundario, styles.botaoMeio]}
          onPress={() => (mostrarForm ? handleCancelarForm() : setMostrarForm(true))}
        >
          <Text style={styles.textoBotaoSecundario}>
            {mostrarForm ? "Cancelar" : "+ Nova consulta"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.botaoSincronizar, styles.botaoMeio]}
          onPress={onIrParaSincronizacao}
        >
          <Text style={styles.textoBotaoSincronizar}>🔄 Sincronizar</Text>
        </TouchableOpacity>
      </View>

      {mostrarForm && (
        <View style={styles.form}>
          <Text style={styles.label}>Médico</Text>
          <View style={styles.chips}>
            {Object.entries(NOMES_MEDICOS).map(([id, nome]) => (
              <TouchableOpacity
                key={id}
                style={[styles.chip, medicoNovaConsulta === id && styles.chipSelecionado]}
                onPress={() => setMedicoNovaConsulta(id)}
              >
                <Text
                  style={[
                    styles.chipTexto,
                    medicoNovaConsulta === id && styles.chipTextoSelecionado,
                  ]}
                >
                  {nome}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Data e horário</Text>
          <TextInput
            style={styles.input}
            value={horarioNovaConsulta}
            onChangeText={setHorarioNovaConsulta}
            placeholder="DD/MM HH:MM"
            placeholderTextColor="#90A4AE"
          />
          {erroForm ? <Text style={styles.erro}>{erroForm}</Text> : null}

          <TouchableOpacity style={styles.botaoPrimario} onPress={handleAdicionarConsulta}>
            <Text style={styles.textoBotaoPrimario}>
              {consultaEditandoId ? "Salvar alterações" : "Cadastrar consulta"}
            </Text>
          </TouchableOpacity>
        </View>
      )}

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
              <View style={styles.itemAcoes}>
                <TouchableOpacity
                  style={styles.botaoAcaoItem}
                  onPress={() => handleIniciarEdicao(item)}
                >
                  <Text style={styles.textoBotaoAcaoItem}>✏️ Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.botaoAcaoItem}
                  onPress={() => handleExcluirConsulta(item.id)}
                >
                  <Text style={[styles.textoBotaoAcaoItem, styles.textoExcluir]}>🗑 Excluir</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />

      <TouchableOpacity style={styles.botaoSecundario} onPress={onAbrirSinaisVitais}>
        <Text style={styles.textoBotaoSecundario}>🩺 Monitorar sinais vitais</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.botaoSecundario} onPress={onAbrirConfirmarConsulta}>
        <Text style={styles.textoBotaoSecundario}>📩 Confirmar consulta por SMS</Text>
      </TouchableOpacity>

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
  blocoSolicitacoes: {
    borderWidth: 1,
    borderColor: "#BBDEFB",
    backgroundColor: "#E3F2FD",
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  tituloSolicitacoes: { fontSize: 13.5, fontWeight: "700", color: "#0D47A1", marginBottom: 8 },
  itemSolicitacao: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
  },
  itemSolicitacaoTexto: { fontSize: 13, color: "#263238" },
  botaoAceitar: {
    backgroundColor: "#1565C0",
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  textoBotaoAceitar: { color: "#fff", fontWeight: "600", fontSize: 12.5 },
  linhaBotoes: { flexDirection: "row", gap: 8, marginBottom: 12 },
  botaoMeio: { flex: 1 },
  botaoSincronizar: {
    backgroundColor: "#1565C0",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  textoBotaoSincronizar: { color: "#fff", fontWeight: "600", fontSize: 14 },
  botaoSecundario: {
    borderWidth: 1.5,
    borderColor: "#1565C0",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    marginBottom: 8,
  },
  textoBotaoSecundario: { color: "#1565C0", fontWeight: "600", fontSize: 14 },
  form: {
    borderWidth: 1,
    borderColor: "#ECEFF1",
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    backgroundColor: "#FAFAFA",
  },
  label: { fontSize: 13, color: "#455A64", marginBottom: 6 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
  chip: {
    borderWidth: 1,
    borderColor: "#CFD8DC",
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  chipSelecionado: { backgroundColor: "#1565C0", borderColor: "#1565C0" },
  chipTexto: { fontSize: 12.5, color: "#455A64", fontWeight: "600" },
  chipTextoSelecionado: { color: "#fff" },
  input: {
    borderWidth: 1,
    borderColor: "#CFD8DC",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: "#263238",
    marginBottom: 8,
  },
  erro: { color: "#D32F2F", fontSize: 12, marginBottom: 8 },
  botaoPrimario: {
    backgroundColor: "#1565C0",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  textoBotaoPrimario: { color: "#fff", fontWeight: "600", fontSize: 14 },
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
  itemAcoes: { flexDirection: "row", gap: 16, marginTop: 8 },
  botaoAcaoItem: { paddingVertical: 2 },
  textoBotaoAcaoItem: { fontSize: 12.5, color: "#1565C0", fontWeight: "600" },
  textoExcluir: { color: "#D32F2F" },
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
