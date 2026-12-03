# Relatório de Bugs

Bugs reais encontrados na revisão do código (não hipotéticos), com passos
de reprodução. Serve como evidência de domínio técnico para a Aula 14.

## 1. Cadastro de paciente não gravava nada — CORRIGIDO

**Como reproduzir (antes da correção):** abrir "Cadastre-se" (paciente),
preencher todos os campos corretamente e tocar em "Criar conta".

**Resultado observado:** aparecia só um `alert("Cadastro realizado com
sucesso!")` — nenhuma requisição era feita à API. O paciente nunca era
salvo no `json-server`.

**Causa:** `handleCadastrar` em `CadastroPacienteScreen.js` nunca chamava
`services/api.js`; e `services/api.js` não tinha nenhuma função de
paciente (só de médico).

**Correção:** adicionado `criarPaciente` em `services/api.js` (mesmo
padrão de `criarMedico`) e `handleCadastrar` agora chama essa função
dentro de `try/catch`. Commit `3dcc024`.

## 2. `BASE_URL` fixa no IP de uma máquina específica — CORRIGIDO

**Como reproduzir (antes da correção):** rodar o app em qualquer rede
diferente da do computador original.

**Resultado observado:** toda chamada à API falhava com "Network request
failed", mesmo com o `json-server` no ar.

**Causa:** `services/api.js` tinha `const BASE_URL =
'http://192.168.15.80:3000'` — um IP fixo de uma máquina.

**Correção:** `BASE_URL` agora lê `EXPO_PUBLIC_API_BASE_URL` do `.env`
(ver `.env.example`), com fallback para `localhost`. Commit `3dcc024`.

## 3. Sinais vitais via Bluetooth (Aula 7) — código nunca existiu — CORRIGIDO

**Como reproduzir (antes da correção):** procurar por
`src/services/bluetooth.js` ou qualquer tela de sinais vitais no app.

**Resultado observado:** não existiam. O commit `bdbb1a8` tem a mensagem
"feat: BLE sinais vitais (Aula 7) e processamento cooperativo (Aula 10)",
mas o diff real daquele commit só alterou `app.json` — os arquivos de
Bluetooth nunca foram de fato commitados.

**Causa:** arquivos perdidos antes do commit (não adicionados ao `git
add`), mas a mensagem do commit descreveu o trabalho como concluído.

**Correção:** `src/services/bluetooth.js` e
`src/screens/Consulta/SinaisVitais.js` reconstruídos, com modo simulado
como padrão e digitação manual como alternativa. Commit `63e1448`.

## 4. Login por senha é simulado — PENDENTE (limitação conhecida)

**Como reproduzir:** fazer login com qualquer e-mail/senha que passe na
validação de formato (não precisa existir cadastro correspondente).

**Resultado observado:** o login sempre "funciona" e gera um
`token-${email}-${Date.now()}` local, sem consultar nenhuma API.

**Causa:** não existe endpoint de autenticação real no projeto — a "API"
é só o `json-server` mock, sem rota de login/senha.

**Status:** não corrigido nesta rodada (fora do escopo definido — exigiria
montar um serviço de autenticação, não apenas consumir um já existente).
Documentado como limitação conhecida no `README.md`.
