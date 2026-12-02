# Conclusão das Funcionalidades Pendentes — Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fazer SMS, mapa, notificação e Bluetooth (sinais vitais) funcionarem
de ponta a ponta no Expo Go, corrigir o cadastro de paciente (não chama a
API) e a URL fixa da API, e reescrever o README técnico — sem nenhuma conta
paga.

**Architecture:** Cada funcionalidade nova é um par `src/services/<nome>.js`
(lógica pura + wrapper fino sobre a lib nativa, sempre devolvendo `null`/aviso
em vez de lançar erro) e `src/screens/Consulta/<Tela>.js` (UI), ligados à
`AreaLogadaScreen` ou `SobreClinicaScreen` via novas entradas em `App.js`.
Testes automatizados cobrem só a lógica pura (parsing, cálculo de data,
geração de HTML, tratamento de erro HTTP) com `jest-expo`, que não existe
ainda no projeto — por isso ele é configurado na Task 1, antes de qualquer
outra.

**Tech Stack:** Expo SDK 51 (gerenciado), React Native 0.74, `expo-sms`,
`expo-notifications`, `react-native-webview`, `react-native-ble-plx` (já
instalado), `jest-expo` (novo, só para teste).

**Spec:** `docs/superpowers/specs/2026-12-01-conclusao-funcionalidades-design.md`

## Global Constraints

- Tem que funcionar no Expo Go, sem development build.
- Nenhuma lib/serviço pode exigir cartão de crédito ou chave paga.
- Toda função que toca hardware/rede devolve `null` ou um aviso em caso de
  falha — nunca lança exceção que derruba a tela (padrão já usado em
  `localizacao.js` e `geocoding.js`).
- Paleta/tom visual existente: azul primário `#1565C0`, títulos `#0D47A1`,
  texto secundário `#607D8B`, avisos `#EF6C00`, erros `#D32F2F`.
- `BASE_URL` da API não pode mais ser um IP fixo de uma máquina.

## Review Focus

- **Bluetooth sem hardware por perto:** emulador/simulador nunca tem um
  periférico BLE real — `MODO_SIMULADO` tem que ser o caminho padrão sem
  exigir nenhuma permissão de Bluetooth concedida. Testado na Task 3.
- **SMS indisponível (emulador/tablet sem chip):** `isAvailableAsync()`
  retornando `false` precisa cair no fallback (ligar/copiar número), nunca
  travar o botão. Testado na Task 4.
- **Notificação com data no passado:** se `dataConsultaISO` já passou (ou
  `minutosAntes` for maior que o tempo restante), o disparo calculado cairia
  no passado — `calcularDataDisparo` precisa de um caso para isso. Testado na
  Task 5.
- **Mapa com coordenadas ainda não carregadas:** `SobreClinicaScreen` só
  libera "Ver no mapa" depois que o geocoding resolve; se chamado sem
  coordenadas, `MapaClinicaScreen` não pode tentar gerar HTML com
  `undefined`. Testado na Task 6.
- **CEP/cadastro com API fora do ar:** `criarPaciente` precisa do mesmo
  tratamento de erro HTTP que `criarMedico` já tem (lança erro com mensagem
  legível, a tela mostra `alert` em vez de travar). Testado na Task 2.

---

## Task 1: Infraestrutura de teste (`jest-expo`)

**Files:**
- Create: `babel.config.js`
- Modify: `package.json` (scripts, devDependencies, bloco `jest`)
- Test: `src/utils/mascaras.test.js` (teste de fumaça, prova que o setup funciona)

**Interfaces:**
- Produces: comando `npm test` executando `jest`, usável por todas as
  demais tasks.

- [ ] **Step 1: Instalar dependências de teste**

```bash
npm install
npx expo install jest-expo jest react-test-renderer --dev
```

- [ ] **Step 2: Criar `babel.config.js` na raiz**

```js
module.exports = function (api) {
  api.cache(true);
  return { presets: ["babel-preset-expo"] };
};
```

- [ ] **Step 3: Adicionar bloco `jest` e script `test` em `package.json`**

```json
"scripts": { "test": "jest" },
"jest": { "preset": "jest-expo" }
```
(adicionar ao objeto existente, sem remover `start`/`android`/`ios`/`web`.)

- [ ] **Step 4: Escrever o teste de fumaça `src/utils/mascaras.test.js`**

```js
import { mascaraCpf } from "./mascaras";

test("mascaraCpf formata 11 digitos como 000.000.000-00", () => {
  expect(mascaraCpf("12345678901")).toBe("123.456.789-01");
});
```

- [ ] **Step 5: Rodar e confirmar que passa**

Run: `npm test`
Expected: PASS (1 suite, 1 test) — confirma que o `jest-expo` está
transformando os módulos corretamente antes das próximas tasks dependerem
disso.

- [ ] **Step 6: Commit**

```bash
git add babel.config.js package.json package-lock.json src/utils/mascaras.test.js
git commit -m "chore: configura jest-expo para testes de logica pura"
```

---

## Task 2: Corrigir API do paciente e URL fixa

**Files:**
- Modify: `services/api.js`
- Modify: `src/screens/CadastroPacienteScreen.js`
- Create: `.env.example`
- Create: `db.json` (seed do mock `json-server`, raiz do projeto)
- Test: `services/api.test.js`

**Interfaces:**
- Consumes: `npm test` da Task 1.
- Produces: `criarPaciente(dados: object): Promise<object>` em
  `services/api.js`, no mesmo padrão de `criarMedico`.

- [ ] **Step 1: Trocar a URL fixa por variável de ambiente em `services/api.js`**

Trocar a primeira linha:
```js
const BASE_URL = 'http://192.168.15.80:3000';
```
por:
```js
const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:3000';
```
(Expo SDK 51 substitui `process.env.EXPO_PUBLIC_*` em build time, sem lib
extra.)

- [ ] **Step 2: Escrever o teste de erro HTTP de `criarPaciente`**

```js
import { criarPaciente } from "./api";

test("criarPaciente lanca erro legivel quando a API responde com falha", async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 500 });

  await expect(criarPaciente({ nome: "Ana" })).rejects.toThrow(
    "Erro HTTP 500 ao cadastrar"
  );
});
```

- [ ] **Step 3: Rodar e confirmar que falha**

Run: `npm test -- api`
Expected: FAIL — `criarPaciente` não existe ainda.

- [ ] **Step 4: Adicionar `criarPaciente` em `services/api.js`**

Mesmo padrão de `criarMedico` (POST, `Content-Type: application/json`, lança
`Error` com `Erro HTTP ${status} ao cadastrar` se `!resposta.ok`), apontando
para `${BASE_URL}/pacientes`.

- [ ] **Step 5: Rodar e confirmar que passa**

Run: `npm test -- api`
Expected: PASS

- [ ] **Step 6: Criar `.env.example` na raiz**

```
# Copie para .env e troque pelo IP da máquina que roda o json-server.
# Em emulador Android, 10.0.2.2 aponta para o localhost do computador;
# em celular físico, use o IP da sua rede local (ex.: 192.168.0.42).
EXPO_PUBLIC_API_BASE_URL=http://localhost:3000
```

- [ ] **Step 7: Criar `db.json` na raiz com coleções vazias**

```json
{
  "medicos": [],
  "pacientes": []
}
```

- [ ] **Step 8: Ligar `CadastroPacienteScreen` à API**

Em `src/screens/CadastroPacienteScreen.js`, importar `criarPaciente` de
`../../services/api`, trocar `handleCadastrar` de síncrona para `async`, e
dentro do `if (validar())` chamar `criarPaciente({ nome, cpf, nascimento,
telefone, email, senha, cep, logradouro, bairro, cidade, uf, foto })` dentro
de `try/catch` — sucesso: `alert("Cadastro realizado com sucesso!")` e
`onVoltarParaLogin()`; falha: `alert(error.message)`, sem navegar (mesmo
padrão de `handleCadastrar` em `CadastroMedicoScreen.js`).

- [ ] **Step 9: Rodar os testes e confirmar que nada quebrou**

Run: `npm test`
Expected: PASS (todas as suítes)

- [ ] **Step 10: Commit**

```bash
git add services/api.js services/api.test.js src/screens/CadastroPacienteScreen.js .env.example db.json
git commit -m "fix: liga cadastro de paciente a API e torna BASE_URL configuravel"
```

---

## Task 3: Bluetooth — sinais vitais simulados

**Files:**
- Create: `src/services/bluetooth.js`
- Create: `src/services/bluetooth.test.js`
- Create: `src/screens/Consulta/SinaisVitais.js`
- Modify: `src/screens/AreaLogadaScreen.js`
- Modify: `App.js`

**Interfaces:**
- Consumes: `npm test` da Task 1.
- Produces: `decodificarFrequencia(bytes: number[]): number` (pulsação em
  bpm), `criarServicoBleSimulado(): ServicoBle`, `criarServicoBleReal(): ServicoBle`,
  `criarServicoBle(): ServicoBle` (escolhe simulado/real por `MODO_SIMULADO`),
  onde `ServicoBle = { conectar(): Promise<void>, desconectar(): void,
  observarFrequencia(cb: (bpm: number) => void): () => void }` em
  `src/services/bluetooth.js`. `TELAS.SINAIS_VITAIS` em `App.js`.

- [ ] **Step 1: Escrever o teste de `decodificarFrequencia`**

```js
import { decodificarFrequencia } from "./bluetooth";

test("decodifica o segundo byte como bpm (formato Heart Rate Measurement)", () => {
  // flags=0x00 (valor em 8 bits), bpm=72
  expect(decodificarFrequencia([0x00, 72])).toBe(72);
});

test("decodifica bpm em 16 bits quando o bit 0 das flags esta ligado", () => {
  // flags=0x01 (valor em 16 bits, little-endian), bpm=300 (0x012C)
  expect(decodificarFrequencia([0x01, 0x2c, 0x01])).toBe(300);
});
```

- [ ] **Step 2: Rodar e confirmar que falha**

Run: `npm test -- bluetooth`
Expected: FAIL — `decodificarFrequencia` não existe ainda.

- [ ] **Step 3: Implementar `src/services/bluetooth.js`**

Formato real do characteristic padrão BLE "Heart Rate Measurement": primeiro
byte são flags; se o bit 0 estiver ligado, o valor da frequência vem nos
próximos 2 bytes (little-endian); senão, vem no próximo 1 byte.
`decodificarFrequencia` implementa só essa conta — é pura, sem import de
`react-native-ble-plx`.

`MODO_SIMULADO = true` (constante exportada, único ponto de troca).
`criarServicoBleSimulado()` devolve um objeto `ServicoBle` cujo
`observarFrequencia(cb)` dispara `cb` a cada ~2s com um bpm aleatório
plausível (60–100), via `setInterval`, e cuja função de cancelamento
(retorno de `observarFrequencia`) faz `clearInterval`; `conectar()` resolve
imediatamente; `desconectar()` não faz nada (não há conexão real).
`criarServicoBleReal()` usa `react-native-ble-plx` (`BleManager`, scan +
connect + `monitorCharacteristicForDevice`, decodificando o valor base64 do
characteristic com `decodificarFrequencia`); `desconectar()` chama
`device.cancelConnection()`. `criarServicoBle()` devolve
`criarServicoBleSimulado()` se `MODO_SIMULADO`, senão `criarServicoBleReal()`.

- [ ] **Step 4: Rodar e confirmar que passa**

Run: `npm test -- bluetooth`
Expected: PASS

- [ ] **Step 5: Criar `src/screens/Consulta/SinaisVitais.js`**

Tela que, no `useEffect`, cria `const servico = criarServicoBle()`, chama
`servico.conectar()` e, depois, `const parar = servico.observarFrequencia(setBpm)`;
no `return` do efeito, chama `parar()` e depois `servico.desconectar()`.
Mostra o bpm atual grande no centro, um aviso fixo "Leitura simulada — sem
hardware conectado" (porque `MODO_SIMULADO` é o padrão), e trata qualquer
rejeição de `conectar()` com aviso em laranja (mesmo padrão das outras
telas) em vez de travar. Sem nenhuma referência a BLE, UUID ou base64 nesta
tela (fica todo no service) — mesmo requisito do commit original. Props:
`{ onVoltar }`.

- [ ] **Step 6: Ligar a tela em `App.js` e `AreaLogadaScreen`**

Em `App.js`: adicionar `TELAS.SINAIS_VITAIS`, importar `SinaisVitais`, e
renderizar passando `onVoltar={() => setTelaAtual(TELAS.AREA_LOGADA)}`.
Em `AreaLogadaScreen.js`: adicionar prop `onAbrirSinaisVitais` e um novo
`TouchableOpacity` ("🩺 Monitorar sinais vitais"), e em `App.js` passar
`onAbrirSinaisVitais={() => setTelaAtual(TELAS.SINAIS_VITAIS)}`.

- [ ] **Step 7: Rodar os testes e confirmar que nada quebrou**

Run: `npm test`
Expected: PASS (todas as suítes)

- [ ] **Step 8: Commit**

```bash
git add src/services/bluetooth.js src/services/bluetooth.test.js src/screens/Consulta/SinaisVitais.js src/screens/AreaLogadaScreen.js App.js
git commit -m "feat: reconstroi sinais vitais via BLE simulado (Aula 7)"
```

---

## Task 4: SMS — confirmação de consulta

**Files:**
- Create: `src/services/sms.js`
- Create: `src/services/sms.test.js`
- Create: `src/screens/Consulta/ConfirmarConsultaScreen.js`
- Modify: `src/screens/AreaLogadaScreen.js`
- Modify: `App.js`
- Modify: `package.json` (dependência `expo-sms`)

**Interfaces:**
- Consumes: `npm test` da Task 1.
- Produces: `montarMensagemConfirmacao(consulta: {paciente: string, data: string,
  hora: string, medico: string}): string`, `confirmarConsultaPorSms(telefone: string,
  mensagem: string): Promise<{enviado: boolean, motivo?: string}>` em
  `src/services/sms.js`. `TELAS.CONFIRMAR_CONSULTA` em `App.js`.

- [ ] **Step 1: Instalar `expo-sms`**

```bash
npx expo install expo-sms
```

- [ ] **Step 2: Escrever o teste de `montarMensagemConfirmacao`**

```js
import { montarMensagemConfirmacao } from "./sms";

test("monta mensagem com paciente, data, hora e medico", () => {
  const msg = montarMensagemConfirmacao({
    paciente: "Ana Souza", data: "10/12/2026", hora: "14:30", medico: "Dr. Roberto Alves",
  });
  expect(msg).toContain("Ana Souza");
  expect(msg).toContain("10/12/2026");
  expect(msg).toContain("14:30");
  expect(msg).toContain("Dr. Roberto Alves");
});
```

- [ ] **Step 3: Rodar e confirmar que falha**

Run: `npm test -- sms`
Expected: FAIL — `src/services/sms.js` não existe.

- [ ] **Step 4: Implementar `src/services/sms.js`**

`montarMensagemConfirmacao` é só template string pura (sem import de
`expo-sms`). `confirmarConsultaPorSms(telefone, mensagem)` importa
`* as SMS from "expo-sms"`, chama `SMS.isAvailableAsync()`; se `false`,
devolve `{ enviado: false, motivo: "indisponivel" }` sem lançar; se `true`,
chama `SMS.sendSMSAsync([telefone], mensagem)` dentro de `try/catch`,
devolvendo `{ enviado: resultado.result === "sent" }` ou, em caso de
exceção, `{ enviado: false, motivo: "erro" }`.

- [ ] **Step 5: Rodar e confirmar que passa**

Run: `npm test -- sms`
Expected: PASS

- [ ] **Step 6: Criar `src/screens/Consulta/ConfirmarConsultaScreen.js`**

Tela com dados fixos de uma consulta de exemplo (paciente/data/hora/médico —
mesmo espírito do `gerarConsultasSimuladas()` que já existe em
`SincronizacaoScreen.js`), telefone da clínica fixo (reaproveitar o padrão de
`ENDERECO_CLINICA` em `SobreClinicaScreen.js`, criar `TELEFONE_CLINICA`),
botão "📩 Confirmar por SMS" chamando `confirmarConsultaPorSms`. Se
`motivo === "indisponivel"`, mostra aviso em laranja com botão alternativo
"Ligar para a clínica" (`Linking.openURL(`tel:${TELEFONE_CLINICA}`)`); se
`enviado === false` com `motivo === "erro"`, mesmo aviso. Props:
`{ onVoltar }`.

- [ ] **Step 7: Ligar a tela em `App.js` e `AreaLogadaScreen`**

Mesmo padrão da Task 3: `TELAS.CONFIRMAR_CONSULTA`, prop
`onAbrirConfirmarConsulta` em `AreaLogadaScreen`, novo
`TouchableOpacity` ("📩 Confirmar consulta por SMS").

- [ ] **Step 8: Rodar os testes e confirmar que nada quebrou**

Run: `npm test`
Expected: PASS

- [ ] **Step 9: Commit**

```bash
git add src/services/sms.js src/services/sms.test.js src/screens/Consulta/ConfirmarConsultaScreen.js src/screens/AreaLogadaScreen.js App.js package.json package-lock.json
git commit -m "feat: confirmacao de consulta por SMS (Aula 13)"
```

---

## Task 5: Notificação local — lembrete de consulta

**Files:**
- Create: `src/services/notificacoes.js`
- Create: `src/services/notificacoes.test.js`
- Modify: `src/screens/Consulta/ConfirmarConsultaScreen.js`
- Modify: `app.json` (plugin `expo-notifications`)
- Modify: `package.json` (dependência `expo-notifications`)

**Interfaces:**
- Consumes: `ConfirmarConsultaScreen.js` da Task 4 (adiciona um controle
  nessa tela, não cria tela nova).
- Produces: `calcularDataDisparo(dataConsultaISO: string, minutosAntes: number): Date | null`
  (devolve `null` se o disparo cair no passado), `solicitarPermissaoNotificacao(): Promise<boolean>`,
  `agendarLembreteConsulta(dataConsultaISO: string, minutosAntes: number, titulo: string, corpo: string): Promise<string | null>`
  (devolve o id do agendamento, ou `null` se não foi possível), em
  `src/services/notificacoes.js`.

- [ ] **Step 1: Instalar `expo-notifications`**

```bash
npx expo install expo-notifications
```

- [ ] **Step 2: Escrever os testes de `calcularDataDisparo`**

```js
import { calcularDataDisparo } from "./notificacoes";

test("calcula a data de disparo subtraindo minutosAntes da data da consulta", () => {
  const disparo = calcularDataDisparo("2026-12-10T14:30:00", 30);
  expect(disparo.toISOString()).toBe(new Date("2026-12-10T14:00:00").toISOString());
});

test("devolve null quando o disparo cairia no passado", () => {
  const disparo = calcularDataDisparo("2020-01-01T10:00:00", 30);
  expect(disparo).toBeNull();
});
```

- [ ] **Step 3: Rodar e confirmar que falha**

Run: `npm test -- notificacoes`
Expected: FAIL — `src/services/notificacoes.js` não existe.

- [ ] **Step 4: Implementar `src/services/notificacoes.js`**

`calcularDataDisparo` é pura: `new Date(dataConsultaISO).getTime() - minutosAntes * 60000`;
devolve `null` se o resultado for `<= Date.now()`. `solicitarPermissaoNotificacao`
importa `* as Notifications from "expo-notifications"`, chama
`getPermissionsAsync()`/`requestPermissionsAsync()`, devolve `true`/`false`
dentro de `try/catch` (nunca lança). `agendarLembreteConsulta` chama
`calcularDataDisparo`; se `null`, devolve `null` sem tentar agendar; senão,
chama `solicitarPermissaoNotificacao()`, e se `true`, chama
`Notifications.scheduleNotificationAsync({ content: { title: titulo, body: corpo },
trigger: disparo })` dentro de `try/catch`, devolvendo o id ou `null` em caso
de erro.

- [ ] **Step 5: Rodar e confirmar que passa**

Run: `npm test -- notificacoes`
Expected: PASS

- [ ] **Step 6: Adicionar o controle em `ConfirmarConsultaScreen.js`**

Abaixo do botão de SMS, um `TouchableOpacity` "🔔 Ativar lembrete 30 min
antes" que chama `agendarLembreteConsulta` com os dados da consulta de
exemplo; mostra confirmação ("Lembrete ativado") ou aviso em laranja
("Não foi possível agendar o lembrete — verifique a permissão de
notificação") quando o retorno for `null`.

- [ ] **Step 7: Configurar `app.json` para `expo-notifications`**

Adicionar ao array `plugins`:
```json
["expo-notifications", {}]
```
(sem ícone/som customizado — usa o padrão do Expo.)

- [ ] **Step 8: Rodar os testes e confirmar que nada quebrou**

Run: `npm test`
Expected: PASS

- [ ] **Step 9: Commit**

```bash
git add src/services/notificacoes.js src/services/notificacoes.test.js src/screens/Consulta/ConfirmarConsultaScreen.js app.json package.json package-lock.json
git commit -m "feat: lembrete local de consulta via expo-notifications (Aula 9)"
```

---

## Task 6: Mapa da clínica (WebView + OpenStreetMap)

**Files:**
- Create: `src/services/mapaHtml.js`
- Create: `src/services/mapaHtml.test.js`
- Create: `src/screens/MapaClinicaScreen.js`
- Modify: `src/screens/SobreClinicaScreen.js`
- Modify: `App.js`
- Modify: `package.json` (dependência `react-native-webview`)
- Modify: `docs/decisoes/ADR-01-mapas.md` (adendo)

**Interfaces:**
- Consumes: `coordenadas: {latitude: number, longitude: number}` que
  `SobreClinicaScreen.js` já obtém de `geocodificar()`.
- Produces: `gerarHtmlMapa(latitude: number, longitude: number, titulo: string): string`
  em `src/services/mapaHtml.js`. `TELAS.MAPA_CLINICA` em `App.js`.

- [ ] **Step 1: Instalar `react-native-webview`**

```bash
npx expo install react-native-webview
```

- [ ] **Step 2: Escrever o teste de `gerarHtmlMapa`**

```js
import { gerarHtmlMapa } from "./mapaHtml";

test("inclui latitude, longitude e titulo no HTML gerado", () => {
  const html = gerarHtmlMapa(-23.561, -46.656, "Clínica App");
  expect(html).toContain("-23.561");
  expect(html).toContain("-46.656");
  expect(html).toContain("Clínica App");
  expect(html).toContain("leaflet");
});
```

- [ ] **Step 3: Rodar e confirmar que falha**

Run: `npm test -- mapaHtml`
Expected: FAIL — `src/services/mapaHtml.js` não existe.

- [ ] **Step 4: Implementar `src/services/mapaHtml.js`**

Função pura que devolve uma string HTML completa carregando Leaflet via CDN
(`<link>`/`<script>` do `unpkg.com/leaflet`), um `<div id="mapa">`, e um
script que cria o mapa centrado em `[latitude, longitude]` (zoom 16), com
tiles do OpenStreetMap (`https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`,
atribuição `© OpenStreetMap contributors`) e um marcador com popup `titulo`.
Escapar `titulo` com `JSON.stringify` ao interpolar no script (evita quebrar
o HTML se o texto tiver aspas).

- [ ] **Step 5: Rodar e confirmar que passa**

Run: `npm test -- mapaHtml`
Expected: PASS

- [ ] **Step 6: Criar `src/screens/MapaClinicaScreen.js`**

Recebe `{ coordenadas, onVoltar }`; se `coordenadas` for `null`/`undefined`,
mostra aviso "Coordenadas ainda não disponíveis" em vez de chamar
`gerarHtmlMapa`/renderizar o `WebView`. Senão, renderiza
`<WebView originWhitelist={["*"]} source={{ html: gerarHtmlMapa(coordenadas.latitude, coordenadas.longitude, "Clínica App") }} style={{ flex: 1 }} />`
ocupando a tela, com um botão "‹ Voltar" sobreposto no topo.

- [ ] **Step 7: Subir o estado de coordenadas para `App.js` e ligar a tela**

Em `App.js`: adicionar `TELAS.MAPA_CLINICA` e
`const [coordenadasClinica, setCoordenadasClinica] = useState(null)`.
Renderizar `MapaClinicaScreen` passando
`coordenadas={coordenadasClinica}` e `onVoltar={() => setTelaAtual(TELAS.SOBRE_CLINICA)}`.
Em `SobreClinicaScreen.js`: adicionar prop `onVerMapa(coordenadas)` e um
`TouchableOpacity` "🗺️ Ver no mapa" (habilitado só quando `coordenadas` não
for `null`) que chama `onVerMapa(coordenadas)`. Em `App.js`, passar
`onVerMapa={(coordenadas) => { setCoordenadasClinica(coordenadas); setTelaAtual(TELAS.MAPA_CLINICA); }}`
para `SobreClinicaScreen`.

- [ ] **Step 8: Adicionar o adendo no ADR-01**

Em `docs/decisoes/ADR-01-mapas.md`, ao final do arquivo, uma seção nova:

```markdown
## Adendo — 2026-12-01

Decisão original (Google Maps) mantida para o futuro, mas **adiada**: o
squad não tem conta Google com faturamento habilitado antes do prazo de
entrega. Implementado como substituto temporário: WebView carregando
Leaflet + tiles do OpenStreetMap (`src/services/mapaHtml.js`), sem chave,
sem cartão de crédito. Quando a chave do Google existir, troca-se só o
conteúdo de `MapaClinicaScreen.js` pelo `MapView` do `react-native-maps` —
a fonte das coordenadas (`geocoding.js`) não muda.
```

- [ ] **Step 9: Rodar os testes e confirmar que nada quebrou**

Run: `npm test`
Expected: PASS

- [ ] **Step 10: Commit**

```bash
git add src/services/mapaHtml.js src/services/mapaHtml.test.js src/screens/MapaClinicaScreen.js src/screens/SobreClinicaScreen.js App.js package.json package-lock.json docs/decisoes/ADR-01-mapas.md
git commit -m "feat: mapa da clinica via WebView + OpenStreetMap (Aula 12)"
```

---

## Task 7: README técnico completo

**Files:**
- Modify: `README.md`

**Interfaces:**
- Consumes: o estado real do projeto após as Tasks 1–6 (nomes de arquivo,
  variáveis de ambiente, scripts) — esta task só pode começar depois delas.

- [ ] **Step 1: Reescrever `README.md` seguindo o modelo que o squad usa**

Usar a estrutura do modelo colado na conversa (Sumário, Como rodar,
Arquitetura, Telas, Serviços externos, Testes, Build de produção,
Limitações conhecidas, Equipe), preenchendo com dados reais:
- **Como rodar:** `npm install`, copiar `.env.example` para `.env` e trocar
  `EXPO_PUBLIC_API_BASE_URL`, subir `npx json-server --watch db.json --port 3000`,
  `npx expo start`. Explicar por que `localhost` não funciona em celular
  físico (precisa do IP da máquina na mesma rede Wi-Fi).
- **Arquitetura / camada de serviços:** tabela com todos os arquivos de
  `src/services/` e `services/api.js`, a distinção entre API própria
  (`services/api.js`, autenticada) e serviços de terceiros
  (`src/services/httpExterno.js`, nunca leva o token da clínica).
- **Telas:** tabela com todas as telas em `src/screens/`, incluindo as
  novas (`ConfirmarConsultaScreen`, `MapaClinicaScreen`,
  `Consulta/SinaisVitais`).
- **Serviços externos:** ViaCEP, Nominatim/OSM (geocoding e mapa),
  `expo-sms`, `expo-notifications`, Bluetooth simulado — nenhum exige chave.
- **Variáveis de ambiente:** só `EXPO_PUBLIC_API_BASE_URL`.
- **Testes:** `npm test` (jest-expo) cobre a lógica pura listada no Review
  Focus deste plano; diz explicitamente que os fluxos de UI (telas) são
  verificados manualmente pelo squad no Expo Go, sem suíte automatizada de
  componente — sem fingir cobertura que não existe.
- **Limitações conhecidas:** Bluetooth em modo simulado (sem hardware real
  testado), notificação só local (sem push remoto/servidor), mapa via
  OpenStreetMap em vez de Google Maps (ver adendo do ADR-01), SMS depende do
  paciente tocar em "enviar" (sem confirmação automática), e a pasta
  `app-base/` é um resíduo do merge inicial do repositório, não usada pelo
  app (`App.js` da raiz não a importa).
- **Equipe:** preencher com quem o squad confirmar.

- [ ] **Step 2: Commit**

```bash
git add README.md
git commit -m "docs: reescreve README tecnico com o estado real do projeto"
```
