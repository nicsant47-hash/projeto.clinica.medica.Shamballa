import { useState } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView, StyleSheet } from "react-native";

import LoginScreen from "./src/screens/LoginScreen";
import CadastroPacienteScreen from "./src/screens/CadastroPacienteScreen";
import CadastroMedicoScreen from "./src/screens/CadastroMedicoScreen";
import SobreClinicaScreen from "./src/screens/SobreClinicaScreen";
import AreaLogadaScreen from "./src/screens/AreaLogadaScreen";
import AgendaMedicoScreen from "./src/screens/AgendaMedicoScreen";
import AreaPacienteScreen from "./src/screens/AreaPacienteScreen";
import SincronizacaoScreen from "./src/screens/Sincronizacao/SincronizacaoScreen";
import SinaisVitais from "./src/screens/Consulta/SinaisVitais";
import ConfirmarConsultaScreen from "./src/screens/Consulta/ConfirmarConsultaScreen";
import MapaClinicaScreen from "./src/screens/MapaClinicaScreen";
import { PAPEIS } from "./src/screens/LoginScreen";

// Navegação simples por enquanto (sem lib de navegação ainda).
// Quando o squad decidir a lib (React Navigation / expo-router),
// é só trocar essa troca de estado pelas rotas.
const TELAS = {
  LOGIN: "LOGIN",
  CADASTRO_PACIENTE: "CADASTRO_PACIENTE",
  CADASTRO_MEDICO: "CADASTRO_MEDICO",
  SOBRE_CLINICA: "SOBRE_CLINICA",
  AREA_LOGADA: "AREA_LOGADA",
  AGENDA_MEDICO: "AGENDA_MEDICO",
  AREA_PACIENTE: "AREA_PACIENTE",
  SINCRONIZACAO: "SINCRONIZACAO",
  SINAIS_VITAIS: "SINAIS_VITAIS",
  CONFIRMAR_CONSULTA: "CONFIRMAR_CONSULTA",
  MAPA_CLINICA: "MAPA_CLINICA",
};

// Decide qual tela pós-login mostrar, de acordo com o papel escolhido
// no Login (recepção/médico/paciente) — ver PAPEIS em LoginScreen.js.
function telaPosLogin(papel) {
  if (papel === PAPEIS.MEDICO) return TELAS.AGENDA_MEDICO;
  if (papel === PAPEIS.PACIENTE) return TELAS.AREA_PACIENTE;
  return TELAS.AREA_LOGADA;
}

export default function App() {
  const [telaAtual, setTelaAtual] = useState(TELAS.LOGIN);
  const [medicoLogadoId, setMedicoLogadoId] = useState(null);
  const [coordenadasClinica, setCoordenadasClinica] = useState(null);
  const [origemMapa, setOrigemMapa] = useState(TELAS.SOBRE_CLINICA);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      {telaAtual === TELAS.LOGIN && (
        <LoginScreen
          onIrParaCadastroPaciente={() => setTelaAtual(TELAS.CADASTRO_PACIENTE)}
          onIrParaCadastroMedico={() => setTelaAtual(TELAS.CADASTRO_MEDICO)}
          onIrParaSobreClinica={() => setTelaAtual(TELAS.SOBRE_CLINICA)}
          onLoginSucesso={({ papel, medicoId }) => {
            setMedicoLogadoId(medicoId ?? null);
            setTelaAtual(telaPosLogin(papel));
          }}
        />
      )}

      {telaAtual === TELAS.CADASTRO_PACIENTE && (
        <CadastroPacienteScreen
          onVoltarParaLogin={() => setTelaAtual(TELAS.LOGIN)}
        />
      )}

      {telaAtual === TELAS.CADASTRO_MEDICO && (
        <CadastroMedicoScreen
          onVoltarParaLogin={() => setTelaAtual(TELAS.LOGIN)}
        />
      )}

      {telaAtual === TELAS.SOBRE_CLINICA && (
        <SobreClinicaScreen
          onVoltarParaLogin={() => setTelaAtual(TELAS.LOGIN)}
          onVerMapa={(coordenadas) => {
            setCoordenadasClinica(coordenadas);
            setOrigemMapa(TELAS.SOBRE_CLINICA);
            setTelaAtual(TELAS.MAPA_CLINICA);
          }}
        />
      )}

      {telaAtual === TELAS.MAPA_CLINICA && (
        <MapaClinicaScreen
          coordenadas={coordenadasClinica}
          onVoltar={() => setTelaAtual(origemMapa)}
        />
      )}

      {telaAtual === TELAS.AREA_LOGADA && (
        <AreaLogadaScreen
          onIrParaSincronizacao={() => setTelaAtual(TELAS.SINCRONIZACAO)}
          onAbrirSinaisVitais={() => setTelaAtual(TELAS.SINAIS_VITAIS)}
          onAbrirConfirmarConsulta={() => setTelaAtual(TELAS.CONFIRMAR_CONSULTA)}
          // Sair só fecha a sessão atual — o token continua salvo, então
          // a biometria segue disponível no próximo login (ver
          // biometriaDisponivel() em services/auth.js).
          onSair={() => setTelaAtual(TELAS.LOGIN)}
        />
      )}

      {telaAtual === TELAS.AGENDA_MEDICO && (
        <AgendaMedicoScreen
          medicoId={medicoLogadoId}
          onSair={() => setTelaAtual(TELAS.LOGIN)}
        />
      )}

      {telaAtual === TELAS.AREA_PACIENTE && (
        <AreaPacienteScreen
          onSair={() => setTelaAtual(TELAS.LOGIN)}
          onVerMapa={(coordenadas) => {
            setCoordenadasClinica(coordenadas);
            setOrigemMapa(TELAS.AREA_PACIENTE);
            setTelaAtual(TELAS.MAPA_CLINICA);
          }}
        />
      )}

      {telaAtual === TELAS.SINCRONIZACAO && (
        <SincronizacaoScreen onVoltar={() => setTelaAtual(TELAS.AREA_LOGADA)} />
      )}

      {telaAtual === TELAS.SINAIS_VITAIS && (
        <SinaisVitais onVoltar={() => setTelaAtual(TELAS.AREA_LOGADA)} />
      )}

      {telaAtual === TELAS.CONFIRMAR_CONSULTA && (
        <ConfirmarConsultaScreen onVoltar={() => setTelaAtual(TELAS.AREA_LOGADA)} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
});
