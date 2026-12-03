import { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Linking } from "react-native";

import { montarMensagemConfirmacao, confirmarConsultaPorSms } from "../../services/sms";
import { agendarLembreteConsulta } from "../../services/notificacoes";

const TELEFONE_CLINICA = "+5511999990000";

// Data de exemplo sempre 7 dias no futuro, para a demonstração nunca cair
// no passado (o que impediria agendar o lembrete).
const DATA_CONSULTA_EXEMPLO = new Date(Date.now() + 7 * 24 * 60 * 60000);

const CONSULTA_EXEMPLO = {
  paciente: "Ana Souza",
  data: DATA_CONSULTA_EXEMPLO.toLocaleDateString("pt-BR"),
  hora: "14:30",
  dataISO: DATA_CONSULTA_EXEMPLO.toISOString(),
  medico: "Dr. Roberto Alves",
};

export default function ConfirmarConsultaScreen({ onVoltar }) {
  const [aviso, setAviso] = useState("");
  const [sucesso, setSucesso] = useState("");

  async function handleConfirmarPorSms() {
    setAviso("");
    setSucesso("");

    const mensagem = montarMensagemConfirmacao(CONSULTA_EXEMPLO);
    const resultado = await confirmarConsultaPorSms(TELEFONE_CLINICA, mensagem);

    if (resultado.enviado) {
      setSucesso("Confirmação enviada por SMS!");
      return;
    }

    setAviso(
      "Não foi possível enviar o SMS por este aparelho. Você pode ligar para a clínica."
    );
  }

  function handleLigar() {
    Linking.openURL(`tel:${TELEFONE_CLINICA}`);
  }

  async function handleAtivarLembrete() {
    setAviso("");
    setSucesso("");

    const id = await agendarLembreteConsulta(
      CONSULTA_EXEMPLO.dataISO,
      30,
      "Lembrete de consulta",
      `Sua consulta com ${CONSULTA_EXEMPLO.medico} é em 30 minutos.`
    );

    if (id) {
      setSucesso("Lembrete ativado!");
      return;
    }

    setAviso(
      "Não foi possível agendar o lembrete — verifique a permissão de notificação."
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onVoltar} style={styles.voltar}>
        <Text style={styles.voltarTexto}>‹ Voltar</Text>
      </TouchableOpacity>

      <Text style={styles.titulo}>Confirmar consulta</Text>
      <Text style={styles.detalhe}>
        {CONSULTA_EXEMPLO.medico} · {CONSULTA_EXEMPLO.data} às {CONSULTA_EXEMPLO.hora}
      </Text>

      <TouchableOpacity style={styles.botaoPrimario} onPress={handleConfirmarPorSms}>
        <Text style={styles.textoBotaoPrimario}>📩 Confirmar por SMS</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.botaoSecundario} onPress={handleAtivarLembrete}>
        <Text style={styles.textoBotaoSecundario}>🔔 Ativar lembrete 30 min antes</Text>
      </TouchableOpacity>

      {sucesso ? <Text style={styles.sucesso}>{sucesso}</Text> : null}

      {aviso ? (
        <>
          <Text style={styles.aviso}>{aviso}</Text>
          <TouchableOpacity style={styles.botaoSecundario} onPress={handleLigar}>
            <Text style={styles.textoBotaoSecundario}>📞 Ligar para a clínica</Text>
          </TouchableOpacity>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 24, paddingTop: 50 },
  voltar: { marginBottom: 16 },
  voltarTexto: { color: "#1565C0", fontSize: 15, fontWeight: "600" },
  titulo: { fontSize: 22, fontWeight: "700", color: "#0D47A1" },
  detalhe: { fontSize: 14, color: "#607D8B", marginTop: 6, marginBottom: 28 },
  botaoPrimario: {
    backgroundColor: "#1565C0",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
  },
  textoBotaoPrimario: { color: "#fff", fontWeight: "600", fontSize: 15 },
  sucesso: { color: "#2E7D32", fontSize: 13, marginTop: 14, textAlign: "center" },
  aviso: { color: "#EF6C00", fontSize: 13, marginTop: 14, textAlign: "center" },
  botaoSecundario: {
    borderWidth: 1.5,
    borderColor: "#1565C0",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 12,
  },
  textoBotaoSecundario: { color: "#1565C0", fontWeight: "600", fontSize: 15 },
});
