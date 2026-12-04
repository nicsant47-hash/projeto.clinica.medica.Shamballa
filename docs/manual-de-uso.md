# Manual de Uso — Clínica App

Este manual explica como usar o aplicativo da clínica no dia a dia. Ele não
fala sobre como o aplicativo foi construído — para isso, veja o README na
raiz do projeto.

## Antes de começar

O aplicativo tem três tipos de pessoa que podem entrar: a recepção, o
médico e o paciente. Na tela de entrada, você escolhe qual dos três é
você, tocando em um dos três botões no topo da tela.

> Hoje, para fins de demonstração, a entrada aceita qualquer e-mail num
> formato válido (algo como `nome@exemplo.com`) e qualquer senha com 6
> letras ou números ou mais. Não existe cadastro prévio de usuário — a
> clínica ainda vai ligar essa tela a um sistema real de autenticação.

## 1. Entrar no aplicativo

1. Abra o aplicativo.
2. Toque em "Recepção", "Médico" ou "Paciente", de acordo com quem está
   usando o aparelho.
3. Se você escolheu "Médico", toque também no nome do médico na lista que
   aparece.
4. Digite um e-mail e uma senha com 6 letras ou números ou mais.
5. Toque em "Entrar".

**O que aparece na tela depois:** a tela muda para a área da pessoa
escolhida — agenda da clínica (recepção), agenda do médico, ou localização
e pedido de consulta (paciente).

**Se der errado:** se aparecer um aviso sobre o e-mail ou a senha, revise
o que foi digitado — o e-mail precisa ter o formato de um e-mail comum, e
a senha precisa ter 6 letras ou números ou mais.

### Entrar com digital ou reconhecimento facial

Depois do primeiro acesso por e-mail e senha, o aplicativo guarda essa
entrada no aparelho e oferece um botão para entrar de novo usando a
digital ou o rosto, sem digitar nada.

1. Na tela de entrada, toque em "Entrar com biometria".
2. Confirme com a digital ou o rosto, do mesmo jeito que você já faz para
   desbloquear o aparelho.

**O que aparece na tela depois:** você entra direto na mesma área de
antes (recepção, médico ou paciente), sem precisar digitar e-mail e
senha.

**Se der errado:** se a digital ou o rosto não forem reconhecidos, o
aplicativo oferece a opção de usar a senha. Esse botão só aparece depois
que você já entrou uma vez por e-mail e senha neste aparelho.

**Sair não apaga essa entrada guardada.** Tocar em "Sair" só fecha a
sessão atual; a próxima pessoa que abrir o aplicativo nesse mesmo
aparelho ainda vai ver o botão de entrar por digital, usando os dados da
última pessoa que entrou por senha. Em aparelho compartilhado, prefira
sempre entrar por e-mail e senha.

## 2. Recepção — agenda da clínica

A recepção vê a lista completa de consultas de todos os médicos.

### Ver a agenda

A tela já abre mostrando a lista de consultas, em ordem de horário. Uma
consulta marcada em laranja, com o aviso "Conflito", significa que dois
médicos (ou o mesmo médico) têm consultas no mesmo horário — vale
confirmar com a pessoa responsável antes de manter os dois horários.

### Cadastrar uma nova consulta

1. Toque em "+ Nova consulta".
2. Toque no nome do médico.
3. Digite a data e o horário no formato dia/mês hora:minuto — por
   exemplo, `25/12 14:30`.
4. Toque em "Cadastrar consulta".

**O que aparece na tela depois:** a nova consulta aparece na lista, na
posição correta por horário.

**Se der errado:** se aparecer o aviso sobre o formato da data, digite de
novo seguindo exatamente o exemplo `25/12 14:30`.

### Editar uma consulta

1. Na lista, toque em "✏️ Editar" na consulta desejada.
2. O formulário abre já preenchido com os dados daquela consulta.
3. Troque o médico e/ou a data/horário, como preferir.
4. Toque em "Salvar alterações".

**O que aparece na tela depois:** a consulta muda na lista, com os novos
dados.

### Excluir uma consulta

1. Na lista, toque em "🗑 Excluir" na consulta desejada.
2. Confirme tocando em "Excluir" na pergunta que aparece.

**O que aparece na tela depois:** a consulta desaparece da lista. Essa
ação não pode ser desfeita pelo aplicativo — se foi engano, é preciso
cadastrar a consulta de novo.

### Aceitar um pedido de consulta de um paciente

Quando um paciente pede uma consulta (veja a seção "Paciente" abaixo),
esse pedido aparece em destaque, no topo da tela da recepção, com o nome
do médico e o horário pedido.

1. Encontre o pedido na lista destacada.
2. Toque em "Aceitar".

**O que aparece na tela depois:** o pedido sai da lista de pedidos
pendentes, e uma nova consulta aparece na agenda com aquele médico e
horário.

### Sincronizar a agenda

1. Toque em "🔄 Sincronizar".
2. Aguarde a barra de progresso terminar.

**O que aparece na tela depois:** o aplicativo mostra quantas consultas
foram verificadas e quantos conflitos de horário foram encontrados. Essa
ação pode ser cancelada a qualquer momento, tocando em "Cancelar", sem
travar o restante do aplicativo.

## 3. Médico — minha agenda

O médico vê só as próprias consultas, sem poder editar nada — editar ou
cancelar uma consulta é sempre feito pela recepção.

1. Entre escolhendo "Médico" e o seu nome na tela de entrada.
2. A tela já mostra a lista das suas consultas, em ordem de horário, com
   o mesmo aviso de "Conflito" quando houver dois horários sobrepostos.

## 4. Paciente — localização e pedido de consulta

### Ver onde fica a clínica

A tela do paciente já abre mostrando o endereço da clínica e a distância
aproximada até o seu aparelho (se você permitir o uso da localização
quando o sistema perguntar).

1. Para ver o mapa, toque em "🗺️ Ver no mapa".

**O que aparece na tela depois:** abre o mapa da região, com um marcador
no endereço da clínica. Toque em "‹ Voltar" para retornar.

**Se der errado:** se o mapa não carregar, verifique a conexão com a
internet do aparelho; o endereço em texto continua visível mesmo sem o
mapa.

### Pedir uma consulta

1. Role a tela até "🗓 Solicitar consulta".
2. Toque no nome do médico desejado.
3. Digite a data e o horário desejados, no formato `25/12 14:30`.
4. Toque em "Solicitar consulta".

**O que aparece na tela depois:** uma mensagem confirma que o pedido foi
enviado, avisando que a clínica vai confirmar o horário depois. Esse
pedido passa a aparecer para a recepção, que decide se aceita aquele
horário (veja a seção "Recepção" acima).

**Se der errado:** se aparecer um aviso sobre o horário, digite de novo
seguindo exatamente o formato do exemplo.

## 5. Sinais vitais durante a consulta

Essa tela mostra os batimentos por minuto de um sensor de pulso ligado
por Bluetooth.

1. Abra "🩺 Monitorar sinais vitais" na área logada.
2. Aguarde o aplicativo tentar se conectar ao sensor.

**O que aparece na tela depois:** se houver um sensor compatível ligado e
pareado, o número de batimentos por minuto aparece e se atualiza sozinho.

**Se der errado:** se nenhum sensor for encontrado, aparece um aviso e um
campo para digitar o valor manualmente — digite o número e toque em
"Usar valor digitado".

> **Hoje este recurso funciona em modo de demonstração**, sem exigir um
> sensor físico real ligado — ver "Limitações conhecidas" no README.

## 6. Confirmar consulta por SMS e lembrete

1. Abra "📩 Confirmar consulta por SMS" na área logada.
2. Toque em "Confirmar por SMS".

**O que aparece na tela depois:** abre o aplicativo de mensagens do
próprio aparelho, já com o número da clínica e o texto da confirmação
preenchidos. É preciso tocar em "Enviar" dentro do aplicativo de
mensagens — o Clínica App não envia a mensagem por conta própria.

**Se der errado:** se o aparelho não conseguir abrir o aplicativo de
mensagens, aparece um aviso sugerindo ligar para a clínica; toque em
"Ligar para a clínica" para abrir o discador já com o número preenchido.

### Lembrete de consulta

Na mesma tela, há o botão "Ativar lembrete".

1. Toque em "Ativar lembrete".
2. Se o sistema perguntar se o aplicativo pode enviar avisos, toque em
   "Permitir".

**O que aparece na tela depois:** uma confirmação de que o lembrete foi
ativado. O aviso chega no aparelho um tempo antes do horário da consulta,
mesmo com o aplicativo fechado.

**Como desligar o lembrete:** vá nas configurações do próprio aparelho,
na parte de notificações, procure "Clínica App" e desligue os avisos ali.
Isso cancela todos os lembretes futuros desse aplicativo.

## Os dados de saúde ficam seguros?

Resposta direta, sem enrolação: **hoje, não existe um servidor real
guardando dados de saúde.** Os sinais vitais e os horários de consulta
mostrados neste aplicativo são de demonstração — ficam só na memória do
aplicativo enquanto ele está aberto, e somem quando ele é encerrado. A
única informação que o aplicativo guarda de fato no aparelho, de forma
protegida, é a chave que permite entrar de novo por digital ou
reconhecimento facial — e mesmo essa chave não é um dado de saúde, é só
uma forma de identificar que você já entrou antes nesse aparelho.

Antes deste aplicativo lidar com dados de saúde reais de pacientes, ele
precisa de um sistema de autenticação de verdade e de um servidor que
siga as exigências legais de proteção de dados de saúde — isso ainda não
existe nesta versão, e está registrado como limitação conhecida no
README técnico.
