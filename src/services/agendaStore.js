// agendaStore.js — fonte única de verdade da agenda, em memória.
//
// Sem backend ainda (ver README, "Para Aula 11"), mas as telas de
// recepção, médico, paciente e sincronização precisam ver os MESMOS
// dados — senão a consulta que a recepção cadastra não aparece pro
// médico, e a solicitação do paciente não chega pra recepção. Este
// módulo guarda esse estado compartilhado enquanto o app estiver aberto
// (reseta a cada reload, o que é esperado — não há persistência real).

import { gerarConsultasSimuladas } from "./agenda";

const QUANTIDADE_INICIAL = 200;

let consultas = gerarConsultasSimuladas(QUANTIDADE_INICIAL);
let solicitacoes = []; // { id, medicoId, horario, status: 'PENDENTE' | 'ACEITA' }

function ordenarPorInicio(lista) {
  return [...lista].sort((a, b) => new Date(a.inicio) - new Date(b.inicio));
}

// Converte "DD/MM HH:MM" (horário local, sem ano — assume o ano atual)
// num par { inicio, fim } em ISO string. Consulta dura 25min, igual às
// simuladas. Retorna null se o formato não for reconhecido.
export function interpretarHorario(texto) {
  const [diaMes, horaMin] = (texto ?? "").trim().split(" ");
  const [dia, mes] = (diaMes ?? "").split("/").map(Number);
  const [hora, minuto] = (horaMin ?? "").split(":").map(Number);

  if (!dia || !mes || Number.isNaN(hora) || Number.isNaN(minuto)) {
    return null;
  }

  const inicio = new Date();
  inicio.setMonth(mes - 1, dia);
  inicio.setHours(hora, minuto, 0, 0);
  const fim = new Date(inicio.getTime() + 25 * 60_000);

  return { inicio: inicio.toISOString(), fim: fim.toISOString() };
}

export function obterConsultas() {
  return ordenarPorInicio(consultas);
}

export function adicionarConsulta({ medicoId, horario }) {
  const intervalo = interpretarHorario(horario);
  if (!intervalo) return null;

  const consulta = { id: `consulta-${Date.now()}`, medicoId, ...intervalo };
  consultas = [...consultas, consulta];
  return consulta;
}

// Edita médico e/ou horário de uma consulta existente. Retorna a consulta
// atualizada, ou null se o id não existir ou o horário for inválido.
export function editarConsulta(id, { medicoId, horario }) {
  const intervalo = interpretarHorario(horario);
  if (!intervalo) return null;

  const existe = consultas.some((c) => c.id === id);
  if (!existe) return null;

  let atualizada = null;
  consultas = consultas.map((c) => {
    if (c.id !== id) return c;
    atualizada = { ...c, medicoId, ...intervalo };
    return atualizada;
  });
  return atualizada;
}

export function excluirConsulta(id) {
  const existe = consultas.some((c) => c.id === id);
  if (!existe) return false;

  consultas = consultas.filter((c) => c.id !== id);
  return true;
}

export function obterSolicitacoesPendentes() {
  return solicitacoes.filter((s) => s.status === "PENDENTE");
}

export function criarSolicitacao({ medicoId, horario }) {
  if (!interpretarHorario(horario)) return null;

  const solicitacao = {
    id: `solicitacao-${Date.now()}`,
    medicoId,
    horario,
    status: "PENDENTE",
  };
  solicitacoes = [...solicitacoes, solicitacao];
  return solicitacao;
}

// Aceitar transforma a solicitação numa consulta real da agenda.
export function aceitarSolicitacao(id) {
  const solicitacao = solicitacoes.find((s) => s.id === id);
  if (!solicitacao) return null;

  const consulta = adicionarConsulta(solicitacao);
  solicitacoes = solicitacoes.map((s) =>
    s.id === id ? { ...s, status: "ACEITA" } : s
  );
  return consulta;
}
