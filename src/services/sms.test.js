import { montarMensagemConfirmacao } from "./sms";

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
