jest.mock("expo-location", () => ({
  requestForegroundPermissionsAsync: jest.fn().mockResolvedValue({ status: "denied" }),
  getCurrentPositionAsync: jest.fn(),
  Accuracy: { Balanced: 3 },
}));

import { obterDistanciaAteClinica } from "./localizacao";

test("obterDistanciaAteClinica devolve null quando a permissao de GPS e negada", async () => {
  const resultado = await obterDistanciaAteClinica({ latitude: -23.5, longitude: -46.6 });
  expect(resultado).toBeNull();
});
