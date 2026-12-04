# Matriz de Contribuições

Gerada a partir do histórico real do Git (`git log --no-merges --format='%h|%an|%ad|%s' --reverse`
e `git log --merges`), não de memória ou intenção. Atualizada em 2026-12-03,
incluindo os commits da reta final (login por papel, agenda compartilhada,
mapa, documentação). Atualize-a de novo se novos commits entrarem antes da
apresentação.

| Integrante | Aulas / recursos sob sua responsabilidade | Telas, services e arquivos principais | Evidências (commits, PRs, revisões) | O que demonstra |
|---|---|---|---|---|
| **Gustavo Nunes** (`gustavonunesx` / `Gustavo Nunes`) | Aulas 01–02 (regex nos formulários), 06 (biometria, foto de perfil, distância até a clínica), 07 (BLE sinais vitais), 09 (notificação/lembrete), 10–11 (processamento cooperativo, sincronização), 12 (mapa da clínica), 13 (SMS), fechamento (login por papel, agenda compartilhada entre recepção/médico/paciente, editar/excluir consulta, upgrade de SDK, correção do cadastro de paciente e médico, README técnico, manual de uso) | `src/services/auth.js`, `bluetooth.js`, `notificacoes.js`, `mapaHtml.js`, `sms.js`, `processamento.js`, `agenda.js`, `agendaStore.js`; `src/screens/Consulta/*`, `MapaClinicaScreen.js`, `AreaLogadaScreen.js`, `AgendaMedicoScreen.js`, `AreaPacienteScreen.js`, `LoginScreen.js`; `services/api.js`; `App.js`; `README.md`, `docs/manual-de-uso.md` | 24 commits (`ee34575`, `7daeee8`, `bdbb1a8`, `1d9ee2e`, `3dcc024`, `63e1448`, `2d793fe`, `1f880e4`, `5207624`, `41ae1f9`, `308964b`, `b2359ae`, `5917985`, `affda14`, `239b46c`, `acd6722`, `7d90b7c`, entre outros); abriu/mesclou o merge integrador `1b4ff00`; revisou/mesclou o PR #3 | Login com biometria e por papel (recepção/médico/paciente), sinais vitais via BLE (com digitação manual), lembrete local, mapa real da clínica (Google Maps), SMS de confirmação, agenda compartilhada entre as três visões com detecção de conflito, correções de integração com a API |
| **Matheus Gamalier** (`Gamas02` / `MATHEUS HENRIQUE GAMALIER`) | Aula 03 (CRUD de médicos consumindo a API), mascaramento de campos de formulário | `services/api.js` (`buscarMedicos`, `criarMedico`, `atualizarMedico`, `excluirMedico`), máscaras em `CadastroPacienteScreen.js`/`CadastroMedicoScreen.js`, `app.json` (versão anterior) | Commits `56bc7c6`, `e3f99be`, `d9dea85`, `3cf6796`, `0065af0`; mesclou o PR #9 | CRUD completo de médicos (GET/POST/PUT/DELETE) integrado ao `json-server`; máscaras de CPF/telefone/CEP nos formulários de cadastro |
| **Lucca Periotto** (`Viganop` / `Lucca`) | Aula 05 (integração externa de CEP e decisão arquitetural) | `src/services/viacep.js`, `httpExterno.js`, `docs/decisoes/ADR-04-cep.md` | Commit `638c5aa`; revisou/mesclou os PRs #4, #5, #6, #7 | Autofill de endereço via ViaCEP, com decisão de arquitetura registrada |
| **Nícolas Santiago** (`nicsant47-hash` / `Santiago46` / `NÍCOLAS SANTIAGO`) | Aulas 01–02 (estrutura inicial do repositório: telas de login e dos dois cadastros, navegação base) | `App.js` (versão inicial), `src/screens/LoginScreen.js`, `CadastroPacienteScreen.js`, `CadastroMedicoScreen.js` (esqueleto inicial, sem foto/API ainda), `app-base/` | Commits `f338b5f`, `de4b6fc`; revisou/mesclou os PRs #1, #2, #10, #11 | Estrutura inicial navegável (login e os dois cadastros) que o restante do squad evoluiu com API (Matheus), CEP (Lucca), foto/biometria (Gustavo) |

## Esclarecendo quem fez o quê no cadastro e na tela principal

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
perfil e os ajustes finais são do Gustavo. A matriz acima já reflete essa
divisão real.

## Como isso foi comprovado

```bash
git shortlog -sn --no-merges            # commits por autor
git log --author="Nome" --oneline       # commits de um integrante específico
git log --follow --format='%h|%an|%ad|%s' -- caminho/do/arquivo.js  # quem tocou um arquivo, e quando
git log --oneline --graph --all         # branches e merges do time
```

## Ressalva importante

Todos os Pull Requests mesclados neste repositório têm a branch de origem
sob a mesma conta (`nicsant47-hash/<nome-da-branch>`), mesmo quando o
conteúdo foi escrito por outro integrante (confirmado pelo autor de cada
commit, acima). Isso é esperado quando o squad usa um único remote
compartilhado para abrir PRs — **mas a evidência de autoria real é o autor
do commit, não o nome da branch do PR**. Antes da apresentação, confirme
que o `git config user.name`/`user.email` de cada integrante estava
correto no momento de cada commit (Aula 01), para que esta matriz resista
à arguição.
