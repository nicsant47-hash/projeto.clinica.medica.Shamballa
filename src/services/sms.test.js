import { montarMensagemConfirmacao, confirmarConsultaPorSms } from "./sms";

test("confirmarConsultaPorSms devolve indisponivel quando o aparelho nao suporta SMS", async () => {
  jest.mock("expo-sms", () => ({
    isAvailableAsync: jest.fn().mockResolvedValue(false),
  }));

  const resultado = await confirmarConsultaPorSms("+5511999990000", "mensagem");
  expect(resultado).toEqual({ enviado: false, motivo: "indisponivel" });
});

test("monta mensagem com paciente, data, hora e medico", () => {
  const msg = montarMensagemConfirmacao({
    paciente: "Ana Souza",
    data: "10/12/2026",
    hora: "14:30",
    medico: "Dr. Roberto Alves",
  });
  expect(msg).toContain("Ana Souza");
  expect(msg).toContain("10/12/2026");
  expect(msg).toContain("14:30");
  expect(msg).toContain("Dr. Roberto Alves");
});
