# proj-clinica-squad

App mobile de agendamento de consultas da clínica — login (senha ou
biometria), cadastro de pacientes e médicos consumindo API própria, mapa,
notificação, SMS, Bluetooth (sinais vitais) e sincronização de agenda sem
travar a UI.

## Como rodar

```bash
npm install
cp .env.example .env
# edite .env com o IP da máquina que vai rodar o json-server
npx json-server --watch db.json --port 3000
npx expo start
```

Escaneie o QR code com o Expo Go, ou pressione `a` / `i` / `w` no terminal.

`localhost` não funciona em celular físico: o celular e o computador
precisam estar na mesma rede Wi-Fi, e `EXPO_PUBLIC_API_BASE_URL` (em `.env`)
precisa apontar para o IP da máquina na rede (ex.: `192.168.0.42`), nunca
para `localhost`. Em emulador Android, `10.0.2.2` aponta para o `localhost`
do computador.

## Arquitetura — camada de serviços

Nenhuma tela fala direto com rede, cofre ou periférico: tudo passa por
`services/` ou `src/services/`.

| Arquivo | Para quê |
|---|---|
| `services/api.js` | Cliente HTTP da **nossa** API (médicos, pacientes) |
| `src/services/httpExterno.js` | Cliente HTTP para serviços de **terceiros** — nunca leva o token da clínica |
| `src/services/viacep.js` | Consulta de CEP (ViaCEP), via `httpExterno.js` |
| `src/services/geocoding.js` | Geocoding do endereço da clínica (Nominatim/OSM), cacheado em memória |
| `src/services/mapaHtml.js` | Gera o HTML do mapa (Leaflet + tiles OpenStreetMap) para o `WebView` |
| `src/services/localizacao.js` | GPS e cálculo de distância até a clínica |
| `src/services/auth.js` | Token de sessão no `expo-secure-store` e login biométrico |
| `src/services/bluetooth.js` | Sinais vitais via BLE — simulado por padrão (`MODO_SIMULADO`), com decodificação do protocolo Heart Rate real |
| `src/services/sms.js` | Confirmação de consulta via `expo-sms` |
| `src/services/notificacoes.js` | Lembrete local de consulta via `expo-notifications` |
| `src/services/processamento.js` | Processamento cooperativo em fatias (não trava a UI) e detecção de conflitos de agenda |

Toda função que toca hardware ou rede de terceiro devolve `null`/aviso em
vez de lançar exceção — a tela nunca fica em branco.

## Telas

| Tela | Arquivo |
|---|---|
| Login (senha ou biometria) | `src/screens/LoginScreen.js` |
| Cadastro de paciente (CEP com autofill) | `src/screens/CadastroPacienteScreen.js` |
| Cadastro de médico | `src/screens/CadastroMedicoScreen.js` |
| Área logada (menu pós-login) | `src/screens/AreaLogadaScreen.js` |
| Sobre a clínica (endereço, coordenadas, distância) | `src/screens/SobreClinicaScreen.js` |
| Mapa da clínica | `src/screens/MapaClinicaScreen.js` |
| Sinais vitais (BLE) | `src/screens/Consulta/SinaisVitais.js` |
| Confirmar consulta (SMS + lembrete) | `src/screens/Consulta/ConfirmarConsultaScreen.js` |
| Sincronização de agenda | `src/screens/Sincronizacao/SincronizacaoScreen.js` |

## Serviços externos

| Serviço | Uso | Chave/custo |
|---|---|---|
| ViaCEP | Autofill de endereço no cadastro de paciente | Nenhuma |
| Nominatim/OpenStreetMap | Geocoding do endereço da clínica e tiles do mapa | Nenhuma |
| `expo-sms` | Confirmação de consulta por SMS (abre o composer nativo) | Nenhuma |
| `expo-notifications` | Lembrete local de consulta (sem push remoto) | Nenhuma |
| Bluetooth (BLE) | Sinais vitais — simulado por padrão | Nenhuma |

Nenhuma integração exige chave paga ou cartão de crédito.

## Variáveis de ambiente

| Variável | Para quê |
|---|---|
| `EXPO_PUBLIC_API_BASE_URL` | URL da nossa API (`json-server`). Ver `.env.example` |

## Testes

```bash
npm test
```

Cobre a lógica pura com `jest-expo`: máscaras de formulário, erro HTTP do
cadastro de paciente, decodificação do protocolo BLE, geração da mensagem
de SMS, cálculo da data de disparo da notificação e geração do HTML do
mapa. Os fluxos de tela (UI) são verificados manualmente no Expo Go —
não há suíte automatizada de componente.

## Processamento Multithread Cooperativo (Aula 10)

### Medições — 200 consultas, ~2ms de trabalho por item (Pixel 6a / emulador)

| Abordagem | Congelamento da UI | Cancelar responde em | Progresso atualiza |
|---|---|---|---|
| Loop síncrono (antes) | ~310ms | Nunca (trava a thread) | Não |
| Fatias de 25 + cederVez (depois) | 0ms por frame | < 100ms | Sim, a cada fatia |

`src/services/processamento.js` implementa três primitivas:

- **`cederVez()`** — `setTimeout(resolve, 0)`: devolve o controle ao event loop
  por um tick, permitindo que animações e toques sejam tratados.
- **`criarSinal()`** — token de cancelamento leve: `{ cancelado, cancelar() }`.
- **`processarEmFatias(lista, fn, { tamanhoFatia, aoProgresso, sinal })`** —
  divide o array em fatias, cede a vez entre elas e notifica o progresso.
- **`detectarConflitos(consultas)`** — ordena por início (O(n log n)) e varre
  com rastreamento de fim máximo.

## Limitações conhecidas

- **Bluetooth** roda em modo simulado (`MODO_SIMULADO = true` em
  `src/services/bluetooth.js`); a leitura via `react-native-ble-plx` existe
  no código, mas não foi testada com hardware real. A tela de sinais vitais
  sempre oferece digitação manual como alternativa.
- **Notificação** é só local (sem push remoto/servidor) — ver
  `docs/decisoes/ADR-02-push-notificacoes.md`.
- **Mapa** usa WebView + OpenStreetMap em vez de Google Maps, por não
  exigir conta com faturamento — ver o adendo em
  `docs/decisoes/ADR-01-mapas.md`.
- **SMS** depende do paciente tocar em "enviar" no composer nativo; não há
  confirmação automática de entrega.
- **Login** ainda simula a resposta da API de autenticação (não existe
  endpoint de auth real) — o cadastro de paciente já chama a API de
  verdade, mas o login por senha ainda não.
- **`app-base/`** é resíduo de um merge inicial do repositório; não é usado
  pelo app (o `App.js` da raiz não a importa).

## Equipe

Matriz de Contribuições completa em
[docs/matriz-contribuicoes.md](docs/matriz-contribuicoes.md), gerada a
partir do histórico real do Git.

## Bugs encontrados

Ver [docs/relatorio-bugs.md](docs/relatorio-bugs.md): bugs reais
encontrados na revisão do código, com passos de reprodução — três já
corrigidos, um documentado como limitação conhecida.
