import { criarPaciente } from "./api";

test("criarPaciente lanca erro legivel quando a API responde com falha", async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 500 });

  await expect(criarPaciente({ nome: "Ana" })).rejects.toThrow(
    "Erro HTTP 500 ao cadastrar"
  );
});
