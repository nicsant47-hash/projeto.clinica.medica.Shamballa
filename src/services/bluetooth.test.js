import { decodificarFrequencia, MODO_SIMULADO, criarServicoBleSimulado } from "./bluetooth";

test("MODO_SIMULADO e o padrao, para funcionar sem hardware ou permissao de Bluetooth", () => {
  expect(MODO_SIMULADO).toBe(true);
});

test("servico simulado conecta e entrega bpm sem depender de hardware", async () => {
  jest.useFakeTimers();
  const servico = criarServicoBleSimulado();
  await servico.conectar();

  const bpm = jest.fn();
  const parar = servico.observarFrequencia(bpm);
  jest.advanceTimersByTime(2000);

  expect(bpm).toHaveBeenCalledTimes(1);
  expect(bpm.mock.calls[0][0]).toBeGreaterThanOrEqual(60);
  expect(bpm.mock.calls[0][0]).toBeLessThanOrEqual(100);

  parar();
  jest.useRealTimers();
});

test("decodifica o segundo byte como bpm (formato Heart Rate Measurement)", () => {
  // flags=0x00 (valor em 8 bits), bpm=72
  expect(decodificarFrequencia([0x00, 72])).toBe(72);
});

test("decodifica bpm em 16 bits quando o bit 0 das flags esta ligado", () => {
  // flags=0x01 (valor em 16 bits, little-endian), bpm=300 (0x012C)
  expect(decodificarFrequencia([0x01, 0x2c, 0x01])).toBe(300);
});
