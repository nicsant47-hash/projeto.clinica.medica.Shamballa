// Dados de agenda — hoje simulados, prontos para trocar pela API real
// (ver "Para Aula 11" no README). Compartilhado entre a tela de Agenda
// (AreaLogadaScreen) e a de Sincronização, para que ambas operem sobre
// exatamente o mesmo conjunto de consultas.

export const NOMES_MEDICOS = {
  "med-1": "Dr. Carlos Souza",
  "med-2": "Dra. Ana Lima",
  "med-3": "Dr. Pedro Alves",
  "med-4": "Dra. Mariana Costa",
  "med-5": "Dr. Rafael Nunes",
};

export function nomeMedico(medicoId) {
  return NOMES_MEDICOS[medicoId] ?? medicoId;
}

// Índices que recebem uma consulta extra sobreposta — o agendamento gerado
// abaixo nunca se sobrepõe por construção (25min de consulta, 30min de
// intervalo), então sem isso detectarConflitos() nunca encontraria nada.
const INDICES_COM_CONFLITO = [5, 40, 120];

export function gerarConsultasSimuladas(quantidade = 200) {
  const agora = Date.now();
  const consultas = Array.from({ length: quantidade }, (_, i) => ({
    id: `c-${i}`,
    medicoId: `med-${(i % 5) + 1}`,
    inicio: new Date(agora + i * 30 * 60_000).toISOString(),
    fim: new Date(agora + i * 30 * 60_000 + 25 * 60_000).toISOString(),
  }));

  INDICES_COM_CONFLITO.forEach((indice, n) => {
    const base = consultas[indice];
    if (!base) return;
    consultas.push({
      id: `c-conflito-${n}`,
      medicoId: base.medicoId,
      inicio: base.inicio,
      fim: base.fim,
    });
  });

  return consultas;
}
