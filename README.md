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

Servidores usados, com suas portas:

| Servidor | Comando | Porta |
|---|---|---|
| `json-server` (API própria — médicos/pacientes) | `npx json-server --watch db.json --port 3000` | `3000` |
| Metro/Expo (empacota e serve o app) | `npx expo start` | `8081` (e `19000`/`19002` em modos legados) |

Escaneie o QR code com o Expo Go, ou pressione `a` / `i` / `w` no terminal.

`localhost` não funciona em celular físico: o celular e o computador
precisam estar na mesma rede Wi-Fi, e `EXPO_PUBLIC_API_BASE_URL` (em `.env`)
precisa apontar para o IP da máquina na rede (ex.: `192.168.0.42`), nunca
para `localhost` — porque `localhost`, dentro do celular, aponta para o
próprio celular, não para o computador que roda o `json-server`. Em
emulador Android, `10.0.2.2` aponta para o `localhost` do computador. Se a
rede do laboratório bloquear a comunicação direta entre aparelhos (ex.:
VPN ou isolamento de clientes no Wi-Fi), use `npx expo start --tunnel`
para acessar por fora da rede local.

## Credenciais de teste

Hoje não existe backend de autenticação real — o login é simulado (ver
"Limitações conhecidas"). Para entrar como qualquer um dos três perfis:

| Perfil | Como entrar |
|---|---|
| Recepção | Tela de login → chip "Recepção" → qualquer e-mail válido (ex. `recepcao@teste.com`) + senha com 6+ caracteres |
| Médico | Tela de login → chip "Médico" → escolher um dos 5 médicos simulados (`med-1` a `med-5`, ver `src/services/agenda.js`) → mesmo e-mail/senha de qualquer formato válido |
| Paciente | Tela de login → chip "Paciente" → mesmo e-mail/senha de qualquer formato válido |

Regra de validação: e-mail no formato `algo@algo.algo`, senha com 6
caracteres ou mais. Qualquer combinação que passe nessas duas regras
entra com sucesso — não há usuário/senha fixos para "decorar".

## Estrutura de pastas

```
.
├── App.js                  # navegação simples por estado (sem lib de rotas)
├── app.config.js           # config do Expo/build (substitui app.json)
├── eas.json                # perfis de build do EAS (preview/production)
├── index.js                # ponto de entrada (registra o App)
├── db.json                 # banco fake do json-server (API própria)
├── services/                # cliente HTTP da API própria da clínica
├── src/
│   ├── components/          # componentes reaproveitados entre telas
│   ├── screens/              # uma tela por arquivo (login, cadastros, áreas logadas...)
│   │   ├── Consulta/          # sinais vitais, confirmação por SMS
│   │   └── Sincronizacao/     # tela de sincronização de agenda
│   └── services/              # regra de negócio pura: auth, agenda, BLE, SMS, notificações...
├── docs/
│   ├── decisoes/              # ADRs — por que cada integração externa foi escolhida
│   ├── manual-de-uso.md       # manual para quem usa o app no dia a dia (sem jargão técnico)
│   └── relatorio-bugs.md
└── app-base/                 # resíduo de merge antigo — não usado (ver "Limitações conhecidas")
```

## Decisões arquiteturais

Cada escolha de serviço externo (o quê, por quê, alternativas descartadas
e o que acontece se o serviço sair do ar) está registrada em
[`docs/decisoes/`](docs/decisoes/):

| ADR | Decisão |
|---|---|
| [00-mapeamento-dependencias-externas.md](docs/decisoes/00-mapeamento-dependencias-externas.md) | Visão geral de todas as dependências externas do app |
| [ADR-01-mapas.md](docs/decisoes/ADR-01-mapas.md) | Mapa da clínica (Google Maps via embed web, sem API key — ver adendo no próprio ADR) |
| [ADR-02-push-notificacoes.md](docs/decisoes/ADR-02-push-notificacoes.md) | Lembrete de consulta (notificação local, sem servidor de push) |
| [ADR-03-sms.md](docs/decisoes/ADR-03-sms.md) | Confirmação de consulta por SMS |
| [ADR-04-cep.md](docs/decisoes/ADR-04-cep.md) | Autofill de endereço por CEP (ViaCEP) |
| [ADR-05-geocoding.md](docs/decisoes/ADR-05-geocoding.md) | Geocoding do endereço da clínica (Nominatim/OSM) |

## Arquitetura — camada de serviços

Nenhuma tela fala direto com rede, cofre ou periférico: tudo passa por
`services/` ou `src/services/`.

| Arquivo | Para quê |
|---|---|
| `services/api.js` | Cliente HTTP da **nossa** API (médicos, pacientes) |
| `src/services/httpExterno.js` | Cliente HTTP para serviços de **terceiros** — nunca leva o token da clínica |
| `src/services/viacep.js` | Consulta de CEP (ViaCEP), via `httpExterno.js` |
| `src/services/geocoding.js` | Geocoding do endereço da clínica (Nominatim/OSM), cacheado em memória |
| `src/services/mapaHtml.js` | Gera o HTML do mapa (embed público do Google Maps) para o `WebView` |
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
- **Mapa** usa WebView + embed público do Google Maps
  (`maps.google.com/maps?...&output=embed`) em vez do SDK nativo
  `react-native-maps`, por não exigir chave de API nem conta com
  faturamento habilitado — ver o adendo em `docs/decisoes/ADR-01-mapas.md`.
  Funciona plenamente dentro do Expo Go e em build nativo, mas não tem os
  recursos de um `MapView` nativo (zoom por gesto fica a cargo do próprio
  Google Maps dentro da página, sem camada de marcador customizável).
- **Ícone do app** (`assets/icon.png`) ainda não existe no repositório —
  builds de produção (EAS) vão falhar até a squad adicionar um ícone real;
  ver "Build e segredos" abaixo.
- **SMS** depende do paciente tocar em "enviar" no composer nativo; não há
  confirmação automática de entrega.
- **Login** ainda simula a resposta da API de autenticação (não existe
  endpoint de auth real) — o cadastro de paciente já chama a API de
  verdade, mas o login por senha ainda não.
- **`app-base/`** é resíduo de um merge inicial do repositório; não é usado
  pelo app (o `App.js` da raiz não a importa).

## Build e segredos

O projeto usa `app.config.js` (não `app.json`) — permite ler variáveis de
ambiente na hora do build, em vez de valores fixos no arquivo. Perfis de
build ficam em `eas.json` (`preview` gera APK para instalar direto no
aparelho; `production` gera o pacote para loja).

Nenhuma chave paga é usada hoje (mapa, SMS e notificação não exigem
chave — ver ADRs). Se uma chave de build vier a ser necessária no futuro,
ela deve ser criada como **EAS Secret** (`eas env:create`), nunca escrita
em `app.config.js` ou comitada — `.gitignore` já bloqueia os formatos
típicos de segredo de build (`*.jks`, `*.keystore`, `*.p8`,
`google-services.json`, etc.).

### Permissões declaradas e por quê

| Permissão | Plataforma | Por quê | Usada em |
|---|---|---|---|
| `CAMERA` | Android/iOS | Foto de perfil no cadastro | `expo-image-picker`, `CadastroPacienteScreen.js` / `CadastroMedicoScreen.js` |
| `USE_BIOMETRIC` / `USE_FINGERPRINT` | Android | Login por digital, sem repetir e-mail/senha | `expo-local-authentication`, `src/services/auth.js` |
| `NSFaceIDUsageDescription` | iOS | Mesmo motivo acima, mas Face ID | `src/services/auth.js` |
| `ACCESS_FINE_LOCATION` / `ACCESS_COARSE_LOCATION` | Android/iOS | Calcular distância até a clínica | `expo-location`, `src/services/localizacao.js` |
| `BLUETOOTH`, `BLUETOOTH_ADMIN`, `BLUETOOTH_CONNECT`, `RECORD_AUDIO`* | Android | Ler sinais vitais de um sensor BLE | `react-native-ble-plx`, `src/services/bluetooth.js` |

\* `RECORD_AUDIO` é exigido pelo Android para apps que fazem varredura
Bluetooth (BLE scan usa o mesmo subsistema de rádio do microfone em
versões antigas do Android) — é injetada automaticamente pelo plugin do
`react-native-ble-plx`, não por uso real de áudio.

Nenhuma permissão é declarada sem uso correspondente no código.

### `versionCode` / `package`

`android.package` é `com.clinicaapp.squad`; `android.versionCode` começa
em `1` (incrementa a cada build enviado à loja — duas versões com o mesmo
`versionCode` são rejeitadas pela Play Store, mesmo que o `version`
visível para o usuário mude).

### Resultado do build

Nenhum build (`eas build`) foi disparado a partir deste ambiente: faltam
uma conta EAS autenticada e o ícone do app (`assets/icon.png`, inexistente
no repositório — ver "Limitações conhecidas"). Esses dois pontos ficam
como pendência explícita para a squad rodar `eas build -p android
--profile preview` localmente, com conta própria, antes da Aula 16, e
registrar aqui o resultado (sucesso ou erro) e, se gerar APK, se foi
testado em aparelho físico.

## Equipe — Matriz de Contribuições

Gerada a partir do histórico real do Git (`git log --no-merges
--format='%h|%an|%ad|%s' --reverse` e `git log --merges`), não de memória
ou intenção. Atualizada em 2026-12-03, incluindo os commits da reta final
(login por papel, agenda compartilhada, mapa, documentação). Atualize-a de
novo se novos commits entrarem antes da apresentação.

| Integrante | Aulas / recursos sob sua responsabilidade | Telas, services e arquivos principais | Evidências (commits, PRs, revisões) | O que demonstra |
|---|---|---|---|---|
| **Gustavo Nunes** (`gustavonunesx` / `Gustavo Nunes`) | Aulas 01–02 (regex nos formulários), 06 (biometria, foto de perfil, distância até a clínica), 07 (BLE sinais vitais), 09 (notificação/lembrete), 10–11 (processamento cooperativo, sincronização), 12 (mapa da clínica), 13 (SMS), fechamento (login por papel, agenda compartilhada entre recepção/médico/paciente, editar/excluir consulta, upgrade de SDK, correção do cadastro de paciente e médico, README técnico, manual de uso) | `src/services/auth.js`, `bluetooth.js`, `notificacoes.js`, `mapaHtml.js`, `sms.js`, `processamento.js`, `agenda.js`, `agendaStore.js`; `src/screens/Consulta/*`, `MapaClinicaScreen.js`, `AreaLogadaScreen.js`, `AgendaMedicoScreen.js`, `AreaPacienteScreen.js`, `LoginScreen.js`; `services/api.js`; `App.js`; `README.md`, `docs/manual-de-uso.md` | 24 commits (`ee34575`, `7daeee8`, `bdbb1a8`, `1d9ee2e`, `3dcc024`, `63e1448`, `2d793fe`, `1f880e4`, `5207624`, `41ae1f9`, `308964b`, `b2359ae`, `5917985`, `affda14`, `239b46c`, `acd6722`, `7d90b7c`, entre outros); abriu/mesclou o merge integrador `1b4ff00`; revisou/mesclou o PR #3 | Login com biometria e por papel (recepção/médico/paciente), sinais vitais via BLE (com digitação manual), lembrete local, mapa real da clínica (Google Maps), SMS de confirmação, agenda compartilhada entre as três visões com detecção de conflito, correções de integração com a API |
| **Matheus Gamalier** (`Gamas02` / `MATHEUS HENRIQUE GAMALIER`) | Aula 03 (CRUD de médicos consumindo a API), mascaramento de campos de formulário | `services/api.js` (`buscarMedicos`, `criarMedico`, `atualizarMedico`, `excluirMedico`), máscaras em `CadastroPacienteScreen.js`/`CadastroMedicoScreen.js`, `app.json` (versão anterior) | Commits `56bc7c6`, `e3f99be`, `d9dea85`, `3cf6796`, `0065af0`; mesclou o PR #9 | CRUD completo de médicos (GET/POST/PUT/DELETE) integrado ao `json-server`; máscaras de CPF/telefone/CEP nos formulários de cadastro |
| **Lucca Periotto** (`Viganop` / `Lucca`) | Aula 05 (integração externa de CEP e decisão arquitetural) | `src/services/viacep.js`, `httpExterno.js`, `docs/decisoes/ADR-04-cep.md` | Commit `638c5aa`; revisou/mesclou os PRs #4, #5, #6, #7 | Autofill de endereço via ViaCEP, com decisão de arquitetura registrada |
| **Nícolas Santiago** (`nicsant47-hash` / `Santiago46` / `NÍCOLAS SANTIAGO`) | Aulas 01–02 (estrutura inicial do repositório: telas de login e dos dois cadastros, navegação base) | `App.js` (versão inicial), `src/screens/LoginScreen.js`, `CadastroPacienteScreen.js`, `CadastroMedicoScreen.js` (esqueleto inicial, sem foto/API ainda), `app-base/` | Commits `f338b5f`, `de4b6fc`; revisou/mesclou os PRs #1, #2, #10, #11 | Estrutura inicial navegável (login e os dois cadastros) que o restante do squad evoluiu com API (Matheus), CEP (Lucca), foto/biometria (Gustavo) |

### Esclarecendo quem fez o quê no cadastro e na tela principal

Na reunião da squad surgiu uma dúvida sobre autoria do cadastro e da tela
principal (login). O Git não deixa margem para "lembrança" — ele grava o
autor de cada commit no momento em que ele foi feito:

- **O esqueleto das telas** (tela de login e os dois formulários de
  cadastro, sem foto e sem chamada de API ainda) é do commit `f338b5f`,
  autor **Nícolas Santiago** — é a estrutura inicial de 05/08.
- **A foto de perfil** (câmera, `expo-image-picker`) foi adicionada depois,
  no commit `7daeee8` de 10/09, autor **Gustavo Nunes** — e vale tanto para
  o cadastro de paciente quanto para o de médico, porque é o mesmo
  componente reaproveitado nos dois.
- **O CRUD de médico ligado à API** (criar/buscar/atualizar/excluir) é dos
  commits `56bc7c6`/`e3f99be`/`d9dea85` de 26/08, autor **Matheus
  Gamalier**.
- **A correção que religou o cadastro de paciente à API** (e tornou a URL
  configurável) é do commit `3dcc024`, autor **Gustavo Nunes**; a correção
  que fez o cadastro de médico voltar a funcionar sem depender da API fora
  do ar é do commit `5917985`, também do Gustavo.

Ou seja: nenhuma das duas falas estava completa — o cadastro (e a tela de
login) começou com o Nícolas, o CRUD de médico é do Matheus, e a foto de
perfil e os ajustes finais são do Gustavo.

### Como isso foi comprovado

```bash
git shortlog -sn --no-merges            # commits por autor
git log --author="Nome" --oneline       # commits de um integrante específico
git log --follow --format='%h|%an|%ad|%s' -- caminho/do/arquivo.js  # quem tocou um arquivo, e quando
git log --oneline --graph --all         # branches e merges do time
```

### Ressalva importante

Todos os Pull Requests mesclados neste repositório têm a branch de origem
sob a mesma conta (`nicsant47-hash/<nome-da-branch>`), mesmo quando o
conteúdo foi escrito por outro integrante (confirmado pelo autor de cada
commit, acima). Isso é esperado quando o squad usa um único remote
compartilhado para abrir PRs — **mas a evidência de autoria real é o autor
do commit, não o nome da branch do PR**. Antes da apresentação, confirme
que o `git config user.name`/`user.email` de cada integrante estava
correto no momento de cada commit (Aula 01), para que esta matriz resista
à arguição.

## Manual de uso

Para quem vai usar o aplicativo no dia a dia (recepção, médico, paciente),
sem jargão técnico: [docs/manual-de-uso.md](docs/manual-de-uso.md).

## Bugs encontrados

Ver [docs/relatorio-bugs.md](docs/relatorio-bugs.md): bugs reais
encontrados na revisão do código, com passos de reprodução — três já
corrigidos, um documentado como limitação conhecida.
