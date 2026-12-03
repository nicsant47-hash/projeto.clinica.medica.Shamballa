# Conclusão das funcionalidades pendentes — Design

- **Data:** 2026-12-01
- **Status:** aprovado pelo squad (conversa com Gustavo, dono do repo)

## Intenção e por quê

O squad listou no grupo (WhatsApp, 01/12/2026) o que falta para a entrega:
README técnico, SMS, mapa, notificações, e checar se Bluetooth, Câmera,
Biometria e GPS funcionam. Uma análise do repositório mostrou que:

- Câmera, Biometria e GPS **já funcionam** (código revisado linha a linha).
- SMS, mapa e notificações **nunca foram implementados** — só existem ADRs
  (decisões), nenhum código.
- Bluetooth foi **perdido**: o commit `bdbb1a8` descreve `src/services/bluetooth.js`
  e `src/screens/Consulta/SinaisVitais.js` na mensagem, mas o diff real só
  mudou `app.json` — os arquivos nunca foram commitados.
- `CadastroPacienteScreen` nunca chama a API (só mostra `alert`), e a
  `BASE_URL` em `services/api.js` é um IP fixo de uma máquina específica.

Este documento cobre o que falta construir para que as 7 funcionalidades do
checklist funcionem de ponta a ponta no Expo Go, sem depender de contas pagas.

## Objetivos

1. SMS: paciente confirma presença via `expo-sms` (abre o composer nativo).
2. Mapa: tela com mapa real da clínica, sem chave paga (WebView + Leaflet/OSM).
3. Notificação: lembrete de consulta agendado localmente (`expo-notifications`,
   modo local — funciona no Expo Go no SDK 51 do projeto).
4. Bluetooth: reconstruir o serviço simulado de sinais vitais e a tela que o
   consome.
5. Corrigir o cadastro de paciente para realmente chamar a API, e tornar a
   URL da API configurável por `.env` (não mais IP fixo de uma pessoa).
6. README técnico completo, no formato que o squad já usa como padrão
   (modelo colado na conversa), preenchido com o estado real do projeto.

## Não-objetivos

- Google Maps real (exige faturamento no Google Cloud — decisão explícita do
  squad de não bloquear nisso agora). Fica registrado como adendo ao ADR-01.
- Gateway de SMS (Twilio/Zenvia) — fora do MVP por decisão do ADR-03.
- Push remoto via servidor/EAS development build — exigiria infraestrutura
  que o projeto não tem (a "API" é um mock `json-server`).
- Troca da navegação manual (`useState` no `App.js`) por React Navigation.
- Qualquer alteração em `app-base/` (resíduo do merge inicial) além de
  documentá-lo como limitação conhecida no README.

## Anti-objetivos (o que tornaria isso um fracasso mesmo funcionando)

- Quebrar Câmera, Biometria, GPS ou o CRUD de médicos que já funcionam.
- Introduzir uma chave paga ou segredo commitado no repositório.
- Deixar qualquer tela sem o "plano B" que o resto do projeto já segue
  (nenhuma função de hardware/rede pode travar o app — sempre aviso, nunca
  exceção não tratada).

## Restrições

- Expo SDK 51, fluxo gerenciado (sem `ios/`/`android/` nativos, sem eject).
- Precisa funcionar no Expo Go (sem development build).
- Sem custo: nenhuma lib/serviço que exija cartão de crédito ou conta paga.
- Sem framework de testes hoje no projeto (nenhum `jest`, nenhum
  `babel.config.js`) — qualquer teste automatizado parte do zero.

## Abordagens consideradas

### Mapa
- **WebView + Leaflet/OpenStreetMap (escolhido):** sem chave, interativo,
  mesma fonte de dados (coordenadas) que `geocoding.js` já produz.
- Imagem estática do mapa: rejeitada — não é mapa de verdade, não atende ao
  requisito da Aula 12.
- Manter só texto (Plano B atual do ADR-01): rejeitada como solução final —
  é o estado *antes* desta entrega, não depois.

### SMS
- **`expo-sms` (único caminho, já decidido no ADR-03):** abre o composer
  nativo com o número e a mensagem prontos; o paciente confirma tocando em
  enviar. Fallback (ligar/copiar número) quando `isAvailableAsync()` for
  `false`.

### Notificação
- **`expo-notifications`, modo local (único caminho viável agora, ADR-02):**
  agenda o lembrete no próprio aparelho. Push remoto fica fora (não-objetivo).

### Bluetooth
- **Reconstrução do serviço simulado descrito no commit perdido:** um único
  ponto de troca (`MODO_SIMULADO`) entre o serviço simulado e o real
  (`react-native-ble-plx`, já instalado), e uma função pura
  (`decodificarFrequencia`) para o parsing dos dados do periférico — testável
  sem hardware. É reconstrução de trabalho já decidido, não uma escolha nova.

### Teste automatizado
- O projeto não tem framework de teste. Configurar `jest-expo` (padrão oficial
  Expo) é mais seguro que `jest` puro, porque já traz os mocks de módulos
  nativos (`expo-*`, `react-native`) prontos, caso testes futuros precisem
  deles. Vamos testar o que é lógica pura (parsing, cálculo de data/hora,
  geração de HTML do mapa) — não há renderização de componente nos testes
  deste plano.
- Alternativa rejeitada: nenhum teste automatizado, só manual — rejeitada
  porque as funções de parsing/cálculo são fáceis de testar sem dispositivo e
  é exatamente o tipo de lógica que quebra silenciosamente.

## O que fica a cargo de quem implementar

- Textos exatos de UI (em português, seguindo o tom já usado nas telas
  existentes: avisos em laranja, nunca erro fatal de hardware/rede).
- Estilo visual exato (cores, espaçamento) — seguir o padrão das telas
  existentes (`#1565C0` primário, `#607D8B`/`#90A4AE` texto secundário).
- Nomes de arquivo dentro de `src/screens/Consulta/` e `src/services/`.
