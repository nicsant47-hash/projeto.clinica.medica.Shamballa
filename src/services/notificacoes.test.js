import { calcularDataDisparo, agendarLembreteConsulta } from "./notificacoes";

test("agendarLembreteConsulta devolve null quando a permissao de notificacao e negada", async () => {
  jest.mock("expo-notifications", () => ({
    getPermissionsAsync: jest.fn().mockResolvedValue({ granted: false }),
    requestPermissionsAsync: jest.fn().mockResolvedValue({ granted: false }),
  }));

  const futuro = new Date(Date.now() + 60 * 60000).toISOString();
  const id = await agendarLembreteConsulta(futuro, 30, "Lembrete", "corpo");
  expect(id).toBeNull();
});

test("calcula a data de disparo subtraindo minutosAntes da data da consulta", () => {
  const futuro = new Date(Date.now() + 60 * 60000).toISOString();
  const disparo = calcularDataDisparo(futuro, 30);
  expect(disparo.getTime()).toBe(new Date(futuro).getTime() - 30 * 60000);
});

test("devolve null quando o disparo cairia no passado", () => {
  const disparo = calcularDataDisparo("2020-01-01T10:00:00", 30);
  expect(disparo).toBeNull();
});
