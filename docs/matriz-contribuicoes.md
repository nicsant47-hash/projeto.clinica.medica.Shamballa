# Matriz de Contribuições

Gerada a partir do histórico real do Git (`git log --format='%h|%an|%s' --no-merges`
e `git log --merges`), não de memória ou intenção. Atualize-a se novos
commits entrarem antes da apresentação.

| Integrante | Aulas / recursos sob sua responsabilidade | Telas, services e arquivos principais | Evidências (commits, PRs, revisões) | O que demonstra |
|---|---|---|---|---|
| **Gustavo Nunes** (`gustavonunesx`) | Aulas 01–02 (regex nos formulários), 06 (biometria, foto de perfil, distância até a clínica), 07 (BLE sinais vitais), 10–11 (processamento cooperativo, sincronização), 07/09/12/13 (reconstrução de Bluetooth, notificação, mapa e SMS), correção do cadastro de paciente e da `BASE_URL`, README técnico | `src/services/auth.js`, `bluetooth.js`, `notificacoes.js`, `mapaHtml.js`, `sms.js`, `processamento.js`; `src/screens/Consulta/*`, `MapaClinicaScreen.js`, `AreaLogadaScreen.js`; `services/api.js` | 13 commits (`ee34575`, `bdbb1a8`, `1d9ee2e`, `7daeee8`, `3dcc024`, `63e1448`, `2d793fe`, `1f880e4`, `5207624`, `41ae1f9`, entre outros); revisou/mesclou o PR #3 | Login com biometria, sinais vitais via BLE (com digitação manual), lembrete local, mapa real da clínica, SMS de confirmação, cadastro de paciente ligado à API |
| **Matheus Gamalier** (`Gamas02` / `MATHEUS HENRIQUE GAMALIER`) | Aula 03 (CRUD de médicos consumindo a API) | `services/api.js` (`buscarMedicos`, `criarMedico`, `atualizarMedico`, `excluirMedico`), `app.json` | Commits `56bc7c6`, `e3f99be`, `d9dea85`, `0065af0`, `3cf6796`; mesclou o PR #9 | CRUD completo de médicos (GET/POST/PUT/DELETE) integrado ao `json-server` |
| **Lucca Periotto** (`Viganop`) | Aula 05 (integração externa de CEP e decisão arquitetural) | `src/services/viacep.js`, `httpExterno.js`, `docs/decisoes/ADR-04-cep.md` | Commit `638c5aa`; revisou/mesclou os PRs #4, #5, #6, #7 | Autofill de endereço via ViaCEP, com decisão de arquitetura registrada |
| **Nícolas Santiago** (`nicsant47-hash` / `NÍCOLAS SANTIAGO`) | Aulas 01–02 (estrutura inicial do repositório e das telas, app base) | `src/screens/LoginScreen.js`, `CadastroPacienteScreen.js`, `CadastroMedicoScreen.js` (versão inicial), `app-base/` | Commits `f338b5f`, `de4b6fc`; revisou/mesclou os PRs #1, #2 | Estrutura inicial navegável (login e cadastros) que o restante do squad evoluiu |

## Como isso foi comprovado

```bash
git shortlog -sn --no-merges            # commits por autor
git log --author="Nome" --oneline       # commits de um integrante específico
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
