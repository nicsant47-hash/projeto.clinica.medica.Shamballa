import { decodificarFrequencia } from "./bluetooth";

test("decodifica o segundo byte como bpm (formato Heart Rate Measurement)", () => {
  // flags=0x00 (valor em 8 bits), bpm=72
  expect(decodificarFrequencia([0x00, 72])).toBe(72);
});

test("decodifica bpm em 16 bits quando o bit 0 das flags esta ligado", () => {
  // flags=0x01 (valor em 16 bits, little-endian), bpm=300 (0x012C)
  expect(decodificarFrequencia([0x01, 0x2c, 0x01])).toBe(300);
});
