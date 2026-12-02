import { mascaraCpf } from "./mascaras";

test("mascaraCpf formata 11 digitos como 000.000.000-00", () => {
  expect(mascaraCpf("12345678901")).toBe("123.456.789-01");
});
