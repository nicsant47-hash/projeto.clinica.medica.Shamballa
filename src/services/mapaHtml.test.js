import { gerarHtmlMapa } from "./mapaHtml";

test("inclui latitude, longitude e titulo no HTML gerado", () => {
  const html = gerarHtmlMapa(-23.561, -46.656, "Clínica App");
  expect(html).toContain("-23.561");
  expect(html).toContain("-46.656");
  expect(html).toContain("Clínica App");
  expect(html).toContain("maps.google.com");
});
