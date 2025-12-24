Como o Sprint-Nexus se propõe a ser uma **"Sala de Guerra Virtual para Times Ágeis"**, os requisitos devem cobrir tanto a parte de comunicação (vídeo/áudio) quanto as ferramentas específicas do Scrum (Sprint, Daily, Poker).

Aqui está a lista consolidada dos **Requisitos Funcionais (RF)** para a sua documentação técnica:

---

# 📄 Documentação de Requisitos Funcionais – Sprint Nexus

## 1. Módulo: Gestão de Acesso e Perfil (Auth)
O alicerce para identificar quem está na reunião.

- **[RF-001] Login de Usuário**  
  O sistema deve permitir que usuários entrem utilizando credenciais válidas (atualmente simulado/integrado ao Oracle).
  
  **História de Usuário (HU-001): Login de Usuário**
  Como um usuário,
  Eu quero fazer login no sistema fornecendo meu e-mail e senha,
  Para que eu possa acessar as funcionalidades da aplicação e participar de cerimônias.
  
  **Pre-condições:**
  *   O usuário já possui uma conta registrada no sistema.
  *   As credenciais (e-mail e senha) fornecidas são válidas.
  
  **Pós-condições:**
  *   O usuário é autenticado e redirecionado para a página do lobby (`/lobby`).
  *   Um token de autenticação é armazenado no cliente para futuras requisições.
  
  **Critérios de Aceite:**
  *   Se o usuário fornecer credenciais válidas, ele deve ser autenticado com sucesso e ser redirecionado para o lobby.
  *   Se o usuário fornecer credenciais inválidas (e-mail não registrado ou senha incorreta), uma mensagem de erro apropriada deve ser exibida na tela de login e o login deve falhar.
  *   O processo de login deve consultar o banco de dados Oracle para verificar as credenciais.
  *   Um token JWT deve ser gerado pelo backend e retornado ao cliente após um login bem-sucedido.

- **[RF-002] Identificação Visual**  
  O sistema deve exibir o nome e o avatar do usuário para todos os participantes da sala.
  
  **História de Usuário (HU-002): Identificação Visual**
  Como um participante em uma sala,
  Eu quero ver o nome e o avatar (ou as iniciais coloridas) de todos os outros participantes,
  Para que eu possa identificar facilmente quem está presente na reunião.
  
  **Pre-condições:**
  *   O usuário está autenticado e conectado a uma sala de reunião.
  *   Outros participantes também estão conectados à mesma sala.
  
  **Pós-condições:**
  *   Cada participante na sala tem seu nome e imagem (avatar ou iniciais coloridas) exibidos em um VideoCard correspondente.
  
  **Critérios de Aceite:**
  *   Para cada participante conectado à sala (incluindo o próprio usuário), um VideoCard deve ser exibido.
  *   O VideoCard de cada participante deve exibir seu nome.
  *   Se a câmera do participante estiver ligada, seu avatar deve ser exibido (ou uma imagem padrão se nenhum avatar for definido).
  *   Se a câmera do participante estiver desligada, as iniciais do seu nome devem ser exibidas dentro de um círculo colorido, onde a cor é gerada a partir do nome do usuário.
  *   A identificação visual (nome e avatar/iniciais) deve ser visível para todos os participantes da sala.
  *   O próprio usuário deve ser identificado como "Você" e "EU" (para iniciais).

- **[RF-003] Status de Conexão**  
  O sistema deve indicar quando um usuário entrou ou saiu da sala em tempo real.
  
  **História de Usuário (HU-003): Status de Conexão**
  Como um participante em uma sala de reunião,
  Eu quero ser notificado em tempo real quando outros usuários entram ou saem da sala,
  Para que eu esteja ciente da composição atual do grupo e de qualquer mudança na presença dos participantes.
  
  **Pre-condições:**
  *   O usuário está autenticado e conectado a uma sala de reunião.
  
  **Pós-condições:**
  *   Quando um novo usuário se conecta à sala, uma notificação visível aparece para todos os outros participantes.
  *   Quando um usuário se desconecta da sala, uma notificação visível aparece para todos os outros participantes.
  *   A lista de participantes exibida na interface é atualizada dinamicamente para refletir as entradas e saídas.
  
  **Critérios de Aceite:**
  *   Ao entrar na sala, o nome de um novo participante deve ser exibido em uma notificação (toast) para os demais.
  *   Ao sair da sala, o nome do participante que saiu deve ser exibido em uma notificação (toast) para os demais.
  *   A interface da grade de vídeos deve atualizar-se automaticamente para adicionar novos participantes e remover os que saem.
  *   As notificações devem ser em tempo real, sem a necessidade de atualização manual da página.

- **[RF-031] Autenticação de Websocket**
  O sistema deve exigir que toda a comunicação em tempo real (via WebSocket) seja autenticada com um token JWT válido, garantindo que apenas usuários logados possam interagir com os eventos da sala.
  
  **História de Usuário (HU-031): Autenticação de Websocket**
  Como um usuário,
  Eu quero que minha conexão em tempo real com a sala seja segura e autenticada,
  Para garantir que apenas usuários logados e autorizados possam participar e interagir com os eventos da sala.
  
  **Pre-condições:**
  *   O usuário está logado na aplicação e possui um token JWT válido.
  *   O usuário tenta se conectar a uma sala de reunião via WebSocket.
  
  **Pós-condições:**
  *   Se o token JWT for válido, a conexão WebSocket é estabelecida com sucesso e o usuário pode interagir com a sala.
  *   Se o token JWT for inválido ou estiver ausente, a conexão WebSocket é rejeitada e o usuário não consegue interagir com a sala.
  
  **Critérios de Aceite:**
  *   Ao tentar iniciar uma conexão WebSocket, o cliente deve enviar um token JWT válido.
  *   O servidor deve validar o token JWT recebido antes de permitir a conexão WebSocket.
  *   Conexões WebSocket sem um token válido ou com um token expirado/inválido devem ser recusadas pelo servidor.
  *   Após a validação bem-sucedida, o ID do usuário autenticado deve ser associado à conexão WebSocket no lado do servidor.
  *   Se a autenticação falhar na conexão WebSocket, o frontend deve exibir uma mensagem de erro e redirecionar o usuário, se necessário.

---

## 2. Módulo: Administração
Funcionalidades restritas a usuários com perfil de administrador.

- **[RF-030] Gestão de Sprints por Administradores**
  O sistema deve restringir as operações de criação, atualização e exclusão de sprints apenas a usuários com o perfil de "admin".
  
  **História de Usuário (HU-030): Gestão de Sprints por Administradores**
  Como um usuário com perfil de administrador,
  Eu quero ter a capacidade exclusiva de criar, atualizar e excluir sprints,
  Para garantir que o planejamento e o ciclo de vida das sprints sejam gerenciados por pessoas autorizadas.
  
  **Pre-condições:**
  *   O usuário está logado na aplicação.
  *   O usuário possui o perfil de 'admin'.
  
  **Pós-condições:**
  *   Um administrador pode criar uma nova sprint.
  *   Um administrador pode modificar os detalhes de uma sprint existente.
  *   Um administrador pode remover uma sprint do sistema.
  *   Usuários que não são administradores não podem realizar essas ações e recebem uma mensagem de erro apropriada.
  
  **Critérios de Aceite:**
  *   A tentativa de um usuário 'comum' (não administrador) de criar uma sprint deve ser recusada com um erro de autorização (status HTTP 403).
  *   A tentativa de um usuário 'comum' (não administrador) de atualizar uma sprint existente deve ser recusada com um erro de autorização (status HTTP 403).
  *   A tentativa de um usuário 'comum' (não administrador) de excluir uma sprint deve ser recusada com um erro de autorização (status HTTP 403).
  *   Um usuário com perfil 'admin' deve ser capaz de criar sprints com sucesso.
  *   Um usuário com perfil 'admin' deve ser capaz de atualizar sprints com sucesso.
  *   Um usuário com perfil 'admin' deve ser capaz de excluir sprints com sucesso.
  *   As rotas de API para criação, atualização e exclusão de sprints devem ser protegidas pelo middleware `adminAuth`.

---

## 3. Módulo: Lobby e Configuração (Pre-Flight)
A preparação antes de entrar na sala, garantindo que tudo funcione.

- **[RF-004] Teste de Dispositivos**  
  O sistema deve permitir que o usuário teste e selecione seu microfone e câmera antes de entrar na sala.
  
  **História de Usuário (HU-004): Teste de Dispositivos**
  Como um usuário no lobby,
  Eu quero testar e selecionar se meu microfone e minha câmera estarão ativos,
  Para garantir que minhas configurações de áudio e vídeo estejam funcionando corretamente e como desejo antes de entrar em uma reunião.
  
  **Pre-condições:**
  *   O usuário está logado e na tela do lobby.
  
  **Pós-condições:**
  *   As preferências de microfone e câmera do usuário (ligado/desligado) são definidas e persistirão ao entrar em uma sala.
  *   O usuário tem confirmação visual da funcionalidade de seu microfone.
  *   O usuário tem confirmação visual de sua câmera (se ligada).
  
  **Critérios de Aceite:**
  *   A interface do lobby deve exibir um preview ou um placeholder para a câmera do usuário.
  *   Deve haver um botão para ligar/desligar a câmera do usuário.
  *   A interface do lobby deve exibir um indicador visual do nível de áudio do microfone do usuário quando o microfone estiver ligado.
  *   Deve haver um botão para ligar/desligar o microfone do usuário.
  *   As configurações de microfone e câmera escolhidas no lobby devem ser mantidas ao entrar em uma sala de reunião.

- **[RF-005] Configuração da Reunião**  
  O sistema deve permitir definir o Título da Reunião.
  
  **História de Usuário (HU-005): Configuração do Título da Reunião**
  Como um usuário,
  Eu quero poder definir um título para minhas reuniões,
  Para que eu e outros participantes saibamos do que se trata a reunião.
  
  **Pre-condições:**
  *   O usuário está logado e na tela do lobby.
  
  **Pós-condições:**
  *   O título definido pelo usuário é associado à reunião e exibido para os participantes, quando aplicável.
  
  **Critérios de Aceite:**
  *   Ao criar uma **nova Sprint**, o título definido para a Sprint (`newSprintTitle`) deve ser utilizado como base para os títulos das cerimônias geradas (ex: "Daily Scrum - [Título da Sprint]").
  *   Ao criar uma **reunião instantânea**, o campo "Título da Reunião" (`instantMeetingTitle`) no frontend permite a inserção de texto, mas este título *não é atualmente persistido ou utilizado* pelo sistema para definir o título real da sala de reunião. A sala instantânea terá um título padrão ou vazio.

- **[RF-006] Criação de Sprint (Planning)**  
  O sistema deve permitir configurar uma nova Sprint definindo:
  - Duração (em dias úteis)
  - Data de Início
  - Meta da Sprint (Sprint Goal)
  
  **História de Usuário (HU-006): Criação de Sprint**
  Como um usuário com perfil de administrador no lobby,
  Eu quero configurar uma nova Sprint, definindo sua duração, data de início e meta,
  Para planejar eficientemente o trabalho do meu time e as cerimônias associadas.
  
  **Pre-condições:**
  *   O usuário está logado na aplicação.
  *   O usuário está na aba "Nova Sprint" do lobby.
  *   O usuário possui perfil de 'admin'.
  
  **Pós-condições:**
  *   Uma nova Sprint é criada no sistema com os detalhes fornecidos (título, duração, data de início, meta).
  *   A nova Sprint é exibida na lista de "Sprints Atuais".
  
  **Critérios de Aceite:**
  *   O usuário deve ser capaz de inserir um "Título da Sprint".
  *   O usuário deve ser capaz de selecionar a "Duração" da Sprint a partir de opções pré-definidas (e.g., 7, 10, 14 dias).
  *   O usuário deve ser capaz de selecionar a "Data de Início" da Sprint usando um seletor de data.
  *   O usuário deve ser capaz de inserir uma "Meta da Sprint" (Sprint Goal), e este campo deve ser obrigatório, com validação no frontend.
  *   Após preencher e salvar, a Sprint deve ser persistida no backend com todos os dados fornecidos.
  *   A nova Sprint deve ser exibida na lista de sprints disponíveis no lobby.

- **[RF-007] Cálculo Automático**  
  O sistema deve calcular automaticamente a Data de Término da Sprint com base na duração informada.
  
  **História de Usuário (HU-007): Cálculo Automático da Data de Término da Sprint**
  Como um usuário com perfil de administrador ao criar uma nova Sprint,
  Eu espero que a data de término da Sprint seja calculada automaticamente pelo sistema,
  Para que eu não precise calcular manualmente e possa confiar que o período da Sprint está correto e consistente.
  
  **Pre-condições:**
  *   O usuário está logado na aplicação e possui perfil de 'admin'.
  *   O usuário está na aba "Nova Sprint" do lobby.
  *   O usuário já definiu a "Duração" e a "Data de Início" da Sprint no formulário.
  
  **Pós-condições:**
  *   A data de término da Sprint é calculada no backend com base na duração e data de início fornecidas.
  *   A data de término calculada é salva no banco de dados (`TB_SN_SPRINTS.END_DATE`) junto com as outras informações da Sprint.
  
  **Critérios de Aceite:**
  *   Ao submeter o formulário de criação de Sprint, o sistema deve utilizar a "Data de Início" e a "Duração" informadas.
  *   O cálculo da "Data de Término" deve ocorrer no backend.
  *   Se a "Duração" fornecida for 'N' (em dias corridos) e a "Data de Início" for 'D', a "Data de Término" calculada deve ser 'D + N dias corridos'.
  *   A "Data de Término" calculada deve ser persistida corretamente na coluna `END_DATE` da tabela `TB_SN_SPRINTS`.

- **[RF-008] Persistência do Planejamento**  
  O sistema deve salvar os dados da Sprint (Título, Meta, Datas) no banco de dados para consulta futura.
  
  **História de Usuário (HU-008): Persistência do Planejamento da Sprint**
  Como um usuário com perfil de administrador,
  Eu quero que os dados das Sprints que crio (Título, Meta, Duração, Datas) sejam salvos permanentemente,
  Para que eu possa consultá-los, gerenciá-los e utilizá-los em futuras reuniões e planejamentos.
  
  **Pre-condições:**
  *   O usuário está logado na aplicação e possui perfil de 'admin'.
  *   O usuário criou uma Sprint com sucesso no lobby.
  
  **Pós-condições:**
  *   Os detalhes da Sprint criada são armazenados no banco de dados.
  *   Os detalhes da Sprint podem ser recuperados e exibidos posteriormente.
  
  **Critérios de Aceite:**
  *   Ao criar uma Sprint, os campos `TITLE`, `DURATION`, `START_DATE`, `END_DATE`, e `GOAL` devem ser inseridos na tabela `TB_SN_SPRINTS` do banco de dados Oracle.
  *   Os dados persistidos no banco de dados devem ser recuperáveis quando a lista de sprints é solicitada (ex: na aba "Sprints Atuais" do lobby).
  *   O sistema deve garantir que os dados da Sprint permaneçam armazenados mesmo após o encerramento da sessão do usuário ou reinício da aplicação.

---

## 3. Módulo: Sala de Conferência (Core)
O ambiente de comunicação em tempo real.

- **[RF-009] Transmissão de Áudio e Vídeo**  
  O sistema deve suportar comunicação em tempo real entre múltiplos participantes (WebRTC).
  
  **História de Usuário (HU-009): Transmissão de Áudio e Vídeo em Tempo Real**
  Como um participante em uma sala de reunião,
  Eu espero poder ver e ouvir os outros participantes em tempo real,
  Para que possamos interagir de forma eficaz durante a reunião.
  
  **Pre-condições:**
  *   O usuário está logado e conectado a uma sala de reunião.
  *   Os participantes ativaram suas câmeras e microfones.
  
  **Pós-condições:**
  *   Os participantes conseguem ver o vídeo e ouvir o áudio uns dos outros em tempo real.
  
  **Critérios de Aceite (refletindo o estado atual):**
  *   **Atenção:** A implementação atual **NÃO** inclui a comunicação de áudio e vídeo em tempo real entre múltiplos participantes via WebRTC.
  *   Atualmente, os componentes `VideoCard` exibem imagens estáticas de avatares dos usuários ou placeholders.
  *   Embora existam controles para ligar/desligar microfone e câmera no frontend, o áudio e vídeo capturados localmente *não são transmitidos* para outros participantes na sala.
  *   O indicador de nível de áudio do microfone (no `Lobby.jsx`) apenas mede a entrada local, mas o áudio não é enviado para a sala.

- **[RF-010] Controles de Mídia**  
  O usuário deve poder ligar/desligar seu microfone e câmera a qualquer momento dentro da sala.
  
  **História de Usuário (HU-010): Controles de Mídia na Sala**
  Como um participante em uma sala de reunião,
  Eu quero ter botões visíveis para ligar e desligar meu microfone e minha câmera a qualquer momento,
  Para que eu possa controlar minha privacidade e minha participação na comunicação.
  
  **Pre-condições:**
  *   O usuário está logado e conectado a uma sala de reunião.
  
  **Pós-condições:**
  *   O estado do microfone (ligado/desligado) e da câmera (ligada/desligada) do usuário é atualizado na interface e refletido para os outros participantes.
  
  **Critérios de Aceite:**
  *   Botões distintos para "Ligar/Desligar Microfone" e "Ligar/Desligar Câmera" devem ser visíveis e acessíveis na interface da sala de reunião.
  *   Clicar no botão do microfone deve alternar seu estado (de ligado para desligado, e vice-versa).
  *   Clicar no botão da câmera deve alternar seu estado (de ligada para desligada, e vice-versa).
  *   A interface do usuário deve fornecer feedback visual sobre o estado atual do microfone e da câmera (ex: ícone de microfone cortado quando desligado).
  *   As alterações no estado do microfone e da câmera devem ser comunicadas ao backend e refletidas na visualização dos outros participantes (no que tange a um indicador visual de status, não a transmissão de streams reais).

- **[RF-011] Compartilhamento de Tela**  
  O sistema deve permitir que um usuário apresente sua tela para os demais.
  
  **História de Usuário (HU-011): Compartilhamento de Tela**
  Como um participante em uma sala de reunião,
  Eu espero poder compartilhar minha tela com os outros participantes,
  Para apresentar documentos, código ou outras informações visuais relevantes para a reunião.
  
  **Pre-condições:**
  *   O usuário está logado e conectado a uma sala de reunião.
  
  **Pós-condições:**
  *   A tela do usuário é transmitida para os outros participantes em tempo real.
  
  **Critérios de Aceite (refletindo o estado atual):**
  *   **Atenção:** A implementação atual **NÃO** inclui a funcionalidade de compartilhamento de tela em tempo real via WebRTC.
  *   Existe um botão "Compartilhar Tela" na interface da sala de reunião que alterna o estado `isScreenSharing` no frontend.
  *   Contudo, não há chamadas para a API WebRTC `navigator.mediaDevices.getDisplayMedia()` no código-fonte, que seria necessária para capturar e transmitir o conteúdo da tela do usuário.
  *   Visualmente, o estado `isScreenSharing` pode ser usado para exibir um placeholder ou indicar que a "tela está sendo compartilhada" no lado do remetente, mas sem a transmissão real para os demais.

- **[RF-012] Contexto da Sprint**  
  A sala deve recuperar e exibir no cabeçalho, de forma persistente, o Título e a Meta da Sprint ativa.
  
  **História de Usuário (HU-012): Contexto da Sprint na Sala**
  Como um participante em uma sala de reunião,
  Eu quero que o título e a meta da Sprint ativa sejam exibidos de forma clara e persistente no cabeçalho da sala,
  Para que todos os membros da equipe possam manter o foco no objetivo principal e no contexto da reunião.
  
  **Pre-condições:**
  *   O usuário está logado e conectado a uma sala de reunião que está vinculada a uma Sprint.
  
  **Pós-condições:**
  *   O cabeçalho da sala exibe o título e a meta da Sprint associada.
  *   Esta informação permanece visível durante toda a reunião.
  
  **Critérios de Aceite:**
  *   Se a sala estiver associada a uma Sprint, o cabeçalho da sala deve exibir o "Título da Sprint".
  *   Se a sala estiver associada a uma Sprint e a Sprint tiver uma meta definida, o cabeçalho da sala também deve exibir a "Meta da Sprint".
  *   O título da reunião (`meetingTitle`) e as informações da Sprint (`sprintTitle`, `sprintGoal`) devem ser buscadas do backend e atualizadas no frontend através da comunicação WebSocket (`room_details`).
  *   Estas informações devem ser apresentadas de forma destacada no componente `Header` da sala.

- **[RF-035] Sincronização de Estado de Mídia**
  O sistema deve garantir que qualquer alteração no estado da mídia de um participante (câmera ou microfone ligado/desligado) seja transmitida em tempo real para todos os outros participantes na sala.
  
  **História de Usuário (HU-035): Sincronização de Estado de Mídia**
  Como um participante em uma sala de reunião,
  Eu quero que as alterações no estado de mídia dos outros participantes (microfone/câmera ligado/desligado) sejam visíveis para mim em tempo real,
  Para que eu possa entender quem está com o microfone ou câmera ativos e reagir apropriadamente.
  
  **Pre-condições:**
  *   O usuário está logado e conectado a uma sala de reunião com outros participantes.
  *   Um ou mais participantes alteram o estado de seu microfone ou câmera.
  
  **Pós-condições:**
  *   A interface do usuário do participante observa a mudança no estado de mídia dos outros participantes.
  *   Os ícones ou indicadores visuais para o microfone e câmera dos participantes são atualizados em tempo real para refletir a nova situação.
  
  **Critérios de Aceite:**
  *   Quando um participante liga ou desliga seu microfone e/ou câmera, um evento `media_state_change` deve ser emitido para o backend.
  *   O backend deve processar este evento, persistir a mudança no banco de dados para o participante, e emitir uma atualização para todos os clientes na sala (através do evento `room_state` ou similar) contendo os estados de mídia atualizados de todos os participantes.
  *   No frontend, a alteração de estado do microfone e/ou câmera de um participante deve ser imediatamente refletida em seu `VideoCard` (ex: exibindo/ocultando o ícone de microfone cortado, alterando o avatar/placeholder da câmera conforme o estado `camOn`).
  *   A atualização visual deve ocorrer em tempo real, sem a necessidade de recarregar a página.

---

## 4. Módulo: Ferramenta – Daily Scrum (Timeboxing)
Focado em manter a reunião diária rápida e objetiva.

- **[RF-013] Timer Individual**  
  O sistema deve fornecer um cronômetro regressivo (Timebox) configurável (ex: 2 min por pessoa).
  
  **História de Usuário (HU-013): Timer Individual (Timebox)**
  Como um participante ou facilitador em uma reunião,
  Eu quero ter um cronômetro regressivo visível e configurável para controlar o tempo de fala individual (timebox),
  Para garantir que as discussões sejam concisas e respeitem os limites de tempo pré-definidos para cada intervenção.
  
  **Pre-condições:**
  *   O usuário está logado e conectado a uma sala de reunião.
  *   O modo da reunião permite a utilização de um timer (ex: modo "meet" ou "daily").
  
  **Pós-condições:**
  *   Um cronômetro regressivo é exibido na interface do usuário e é sincronizado para todos os participantes.
  *   O timer pode ser iniciado com uma duração configurável ou padrão.
  
  **Critérios de Aceite:**
  *   Um cronômetro regressivo deve ser exibido na sidebar da sala de reunião.
  *   O timer deve ser visível para todos os participantes da sala e sincronizado em tempo real pelo backend.
  *   No modo "Daily Scrum", deve ser possível iniciar um timer padrão de 2 minutos por pessoa.
  *   O timer deve permitir a configuração de sua duração (a partir de um valor inicial definido no estado `dailyTimer` e/ou por um valor passado na ação `startTimer`).
  *   O tempo restante do cronômetro deve ser atualizado a cada segundo.
  *   Quando o timer chega a zero, um evento (`timer_end`) deve ser emitido pelo backend, parando o cronômetro.

- **[RF-014] Gestão de Turno**  
  O sistema deve destacar visualmente quem é o orador ativo (Active Speaker).
  
  **História de Usuário (HU-014): Gestão de Turno (Orador Ativo)**
  Como um participante em uma reunião Daily Scrum,
  Eu quero que o orador ativo seja visualmente destacado,
  Para que eu saiba claramente quem está falando no momento e para quem devo prestar atenção.
  
  **Pre-condições:**
  *   O usuário está logado e conectado a uma sala de reunião no modo "Daily Scrum".
  *   O Daily Scrum foi iniciado e há um orador ativo.
  
  **Pós-condições:**
  *   O VideoCard e o nome na lista de participantes do orador ativo são visualmente destacados.
  
  **Critérios de Aceite:**
  *   Quando um participante é designado como o "orador ativo" pelo sistema (via `daily_state_update` do backend), seu `VideoCard` na grade de vídeos deve ser visualmente destacado (ex: com uma borda azul e uma tag "Falando").
  *   O nome do orador ativo na lista de participantes da sidebar (no modo "Daily Scrum") deve ser visualmente destacado (ex: com a cor verde e em negrito).
  *   A transição do destaque entre oradores deve ocorrer em tempo real.
  *   Um som sutil deve ser reproduzido para notificar os participantes sobre a mudança do orador ativo.

- **[RF-015] Feedback Visual de Tempo**  
  O sistema deve alertar (ex: mudando a cor) quando o tempo do orador estiver acabando.
  
  **História de Usuário (HU-015): Feedback Visual de Tempo**
  Como um participante em uma reunião com timebox,
  Eu quero receber um alerta visual quando o tempo do orador estiver acabando,
  Para que eu possa me preparar para a transição ou para que o orador atual possa concluir rapidamente sua fala.
  
  **Pre-condições:**
  *   O usuário está logado e conectado a uma sala de reunião onde um cronômetro regressivo está ativo (ex: Daily Scrum).
  *   O tempo restante no cronômetro atinge um limite predefinido para alerta.
  
  **Pós-condições:**
  *   O cronômetro ou a área de exibição do tempo altera sua aparência (ex: cor) para indicar que o tempo está acabando.
  
  **Critérios de Aceite (refletindo o estado atual):**
  *   **Atenção:** A implementação atual **NÃO** fornece um alerta visual (como mudança de cor ou outro feedback visual explícito) quando o tempo do orador está acabando.
  *   O cronômetro regressivo é exibido na sidebar e atualiza-se a cada segundo, mostrando o tempo restante.
  *   No entanto, a cor ou o estilo do display do timer não mudam quando o tempo se aproxima do fim.

- **[RF-016] Status de Conclusão**  
  O sistema deve permitir marcar quem já falou ("Done"), evitando confusão sobre quem falta.
  
  **História de Usuário (HU-016): Status de Conclusão de Fala**
  Como um participante ou facilitador em uma Daily Scrum,
  Eu quero ver claramente quais participantes já completaram sua fala,
  Para evitar confusão e garantir que todos tenham tido a oportunidade de compartilhar suas atualizações.
  
  **Pre-condições:**
  *   O usuário está logado e conectado a uma sala de reunião no modo "Daily Scrum".
  *   A Daily Scrum foi iniciada e os participantes estão falando.
  
  **Pós-condições:**
  *   Os participantes que já completaram sua fala são visualmente marcados na lista de participantes.
  
  **Critérios de Aceite:**
  *   No modo "Daily Scrum", a lista de participantes na sidebar deve exibir um indicador visual (ex: um ícone de "check" verde) ao lado do nome de cada participante que já completou sua fala.
  *   Este status deve ser atualizado em tempo real para todos os participantes na sala.
  *   A marcação de "concluído" para um participante deve ocorrer quando o facilitador (ou o sistema, ao avançar automaticamente) avança para o próximo orador.
  *   O backend deve gerenciar a lista de oradores concluídos (`dailyScrumStates[roomId].completed`) e transmiti-la via `daily_state_update`.

- **[RF-033] Fila de Oradores Randomizada**
  Ao iniciar a Daily Scrum, o sistema deve criar uma fila de oradores (speaker queue) com ordem randomizada, garantindo que a sequência de falas seja diferente a cada dia.
  
  **História de Usuário (HU-033): Fila de Oradores Randomizada**
  Como um participante ou facilitador de uma Daily Scrum,
  Eu quero que a ordem dos oradores seja randomizada automaticamente ao iniciar a reunião,
  Para garantir que a sequência de falas seja justa e variada, evitando padrões previsíveis.
  
  **Pre-condições:**
  *   O usuário está logado e conectado a uma sala de reunião.
  *   A Daily Scrum está prestes a ser iniciada no modo "daily".
  
  **Pós-condições:**
  *   Uma fila de oradores é estabelecida no backend com uma ordem randomizada, e o primeiro orador ativo é definido.
  *   A ordem de fala dos participantes é diferente da sessão anterior ou de uma ordem alfabética/fixa.
  
  **Critérios de Aceite:**
  *   Ao iniciar a Daily Scrum (através da ação no frontend que dispara `socket.emit('start_daily')`), o backend deve obter a lista de participantes da sala.
  *   Esta lista de participantes deve ser embaralhada (randomizada) no backend usando `sort(() => 0.5 - Math.random())`.
  *   A fila de oradores (`dailyScrumStates[roomId].queue`) deve ser definida no backend com base nesta ordem randomizada.
  *   O primeiro orador ativo (`dailyScrumStates[roomId].activeSpeaker`) deve ser o primeiro participante da fila randomizada.
  *   As atualizações subsequentes de orador ativo (ao avançar para o próximo) devem seguir esta fila randomizada.

- **[RF-034] Avanço na Fila de Oradores**
  O sistema deve permitir avançar para o próximo orador na fila, movendo o orador anterior para uma lista de "concluídos" e destacando o novo orador ativo.
  
  **História de Usuário (HU-034): Avanço na Fila de Oradores**
  Como um facilitador em uma Daily Scrum,
  Eu quero avançar para o próximo orador na fila quando o atual terminar sua fala,
  Para manter o fluxo da reunião, marcar o orador anterior como "concluído" e destacar o novo orador.
  
  **Pre-condições:**
  *   O usuário está logado e conectado a uma sala de reunião no modo "Daily Scrum".
  *   A Daily Scrum foi iniciada e há uma fila de oradores.
  *   Existe um orador ativo.
  
  **Pós-condições:**
  *   O orador ativo anterior é movido para a lista de oradores "concluídos".
  *   O próximo orador da fila se torna o novo orador ativo e é visualmente destacado.
  *   O estado da Daily Scrum é atualizado em tempo real para todos os participantes.
  
  **Critérios de Aceite:**
  *   Quando a ação para avançar o orador é disparada (ex: por um botão "Próximo Orador"), o backend deve mover o `activeSpeaker` atual (Oracle DB ID) para a lista `dailyScrumStates[roomId].completed`.
  *   O backend deve então remover este orador da `dailyScrumStates[roomId].queue` e definir o próximo participante da fila como o novo `activeSpeaker`.
  *   O novo estado da Daily Scrum (incluindo `activeSpeaker` e `completedSpeakers` atualizados) deve ser transmitido a todos os clientes via `daily_state_update`.
  *   No frontend, o destaque visual do orador ativo deve ser removido do participante anterior e aplicado ao novo orador ativo.
  *   O participante anterior deve exibir o indicador visual de "concluído".
  *   **Atenção:** No momento, não há um botão visível no componente `Sidebar.jsx` para o usuário disparar a ação `nextSpeaker` do `useMeetingStore`. A funcionalidade lógica está presente no backend e na store, mas o controle direto na UI para o usuário está ausente.
  
  **História de Usuário (HU-034): Avanço na Fila de Oradores**
  Como um facilitador em uma Daily Scrum,
  Eu quero avançar para o próximo orador na fila quando o atual terminar sua fala,
  Para manter o fluxo da reunião, marcar o orador anterior como "concluído" e destacar o novo orador.
  
  **Pre-condições:**
  *   O usuário está logado e conectado a uma sala de reunião no modo "Daily Scrum".
  *   A Daily Scrum foi iniciada e há uma fila de oradores.
  *   Existe um orador ativo.
  
  **Pós-condições:**
  *   O orador ativo anterior é movido para a lista de oradores "concluídos".
  *   O próximo orador da fila se torna o novo orador ativo e é visualmente destacado.
  *   O estado da Daily Scrum é atualizado em tempo real para todos os participantes.
  
  **Critérios de Aceite:**
  *   Quando a ação para avançar o orador é disparada (ex: por um botão "Próximo Orador"), o backend deve mover o `activeSpeaker` atual (Oracle DB ID) para a lista `dailyScrumStates[roomId].completed`.
  *   O backend deve então remover este orador da `dailyScrumStates[roomId].queue` e definir o próximo participante da fila como o novo `activeSpeaker`.
  *   O novo estado da Daily Scrum (incluindo `activeSpeaker` e `completedSpeakers` atualizados) deve ser transmitido a todos os clientes via `daily_state_update`.
  *   No frontend, o destaque visual do orador ativo deve ser removido do participante anterior e aplicado ao novo orador ativo.
  *   O participante anterior deve exibir o indicador visual de "concluído".
  *   **Atenção:** No momento, não há um botão visível no componente `Sidebar.jsx` para o usuário disparar a ação `nextSpeaker` do `useMeetingStore`. A funcionalidade lógica está presente no backend e na store, mas o controle direto na UI para o usuário está ausente.

---

## 5. Módulo: Ferramenta – Planning Poker (Estimativa)
Para alinhar o esforço das tarefas sem viés.

- **[RF-017] Baralho Virtual**  
  O sistema deve apresentar cartas de estimativa (sequência Fibonacci: 1, 2, 3, 5, 8, 13...) para cada participante.
  
  **História de Usuário (HU-017): Baralho Virtual**
  Como um participante em uma sessão de Planning Poker,
  Eu quero ver um conjunto de cartas de estimativa virtuais para escolher,
  Para que eu possa selecionar meu voto para o esforço da tarefa em discussão.
  
  **Pre-condições:**
  *   O usuário está logado e conectado a uma sala de reunião no modo "Planning Poker".
  
  **Pós-condições:**
  *   Um "baralho" virtual de cartas de estimativa é exibido na sidebar da sala.
  *   O usuário pode interagir com essas cartas para fazer sua seleção.
  
  **Critérios de Aceite:**
  *   Quando o modo da reunião é "Planning Poker", uma grade de botões representando as cartas de estimativa deve ser exibida na sidebar.
  *   As cartas de estimativa devem seguir a sequência Fibonacci (ou similar, conforme `POKER_CARDS` definido no `constants.js`) e incluir opções especiais (ex: '?', '☕').
  *   Cada carta deve ser um elemento clicável que permite ao usuário selecionar seu voto.
  *   A carta selecionada pelo usuário deve ser visualmente destacada (ex: com um `variant='controlActive'`).
  *   As cartas devem ser desabilitadas para seleção uma vez que os votos foram revelados.

- **[RF-018] Voto Secreto**  
  O sistema deve permitir que os usuários selecionem uma carta, mas ocultar o valor dos outros participantes até a revelação.
  
  **História de Usuário (HU-018): Voto Secreto**
  Como um participante em uma sessão de Planning Poker,
  Eu quero que meu voto permaneça secreto para os outros participantes até que os votos sejam revelados,
  Para evitar viés e influência nas estimativas dos meus colegas.
  
  **Pre-condições:**
  *   O usuário está logado e conectado a uma sala de reunião no modo "Planning Poker".
  *   O usuário selecionou uma carta de estimativa.
  
  **Pós-condições:**
  *   O voto do usuário é registrado no sistema, mas não é imediatamente visível para os outros.
  *   Os outros participantes apenas veem que o usuário "votou", sem saber qual carta foi escolhida.
  
  **Critérios de Aceite:**
  *   Ao selecionar uma carta (clicando em um botão de carta), o voto do usuário é enviado ao backend e persistido.
  *   Antes da revelação dos votos, a interface para outros participantes (ex: na sidebar e nos VideoCards) deve exibir apenas um status de "Votou" (ou um ícone de check) para indicar que a estimativa foi submetida, sem mostrar o valor da carta.
  *   O backend deve notificar os clientes que um voto foi feito, mas sem divulgar o valor da carta, até que a revelação seja solicitada (`votes_update`).
  *   Apenas o próprio usuário que votou deve ver sua carta selecionada (destacada na UI) antes da revelação.

- **[RF-019] Revelação Sincronizada**  
  O sistema deve permitir que o facilitador (ou qualquer membro) revele todas as cartas simultaneamente.
  
  **História de Usuário (HU-019): Revelação Sincronizada de Votos**
  Como um participante em uma sessão de Planning Poker,
  Eu quero poder revelar todos os votos submetidos simultaneamente,
  Para que todos possam ver as estimativas de cada um e iniciar a discussão sobre as diferenças.
  
  **Pre-condições:**
  *   O usuário está logado e conectado a uma sala de reunião no modo "Planning Poker".
  *   Os participantes submeteram seus votos.
  
  **Pós-condições:**
  *   Os valores das cartas de todos os participantes são exibidos para todos na sala.
  *   O botão de "Revelar Votos" fica desabilitado após a revelação.
  
  **Critérios de Aceite:**
  *   Deve haver um botão "Revelar Votos" visível na sidebar quando a reunião estiver no modo "Planning Poker".
  *   Ao clicar neste botão, um evento é enviado ao backend (`reveal_votes`) para solicitar a revelação.
  *   O backend deve recuperar todos os votos (com os valores das cartas) e transmiti-los a todos os clientes na sala via `votes_revealed`.
  *   No frontend, a interface de todos os participantes deve ser atualizada para exibir os valores das cartas de cada votante na sidebar e nos VideoCards.
  *   O botão "Revelar Votos" deve ser desabilitado (ou ocultado) após a revelação para impedir novas revelações até um reset.
  *   A revelação deve ser em tempo real e sincronizada para todos os participantes.

- **[RF-020] Reset de Rodada**  
  O sistema deve permitir limpar a mesa para iniciar uma nova estimativa.
  
  **História de Usuário (HU-020): Reset de Rodada**
  Como um participante em uma sessão de Planning Poker,
  Eu quero poder limpar os votos atuais e redefinir o estado da rodada,
  Para que possamos iniciar uma nova estimativa para uma nova tarefa ou re-estimar uma tarefa existente.
  
  **Pre-condições:**
  *   O usuário está logado e conectado a uma sala de reunião no modo "Planning Poker".
  *   Uma rodada de estimativa foi concluída ou precisa ser cancelada.
  
  **Pós-condições:**
  *   Todos os votos são apagados.
  *   O estado de "revelado" é revertido.
  *   Todos os participantes podem votar novamente.
  
  **Critérios de Aceite:**
  *   Deve haver um botão "Reiniciar" visível na sidebar quando a reunião estiver no modo "Planning Poker".
  *   Ao clicar neste botão, um evento (`reset_votes`) é enviado ao backend para solicitar o reset.
  *   O backend deve apagar todos os votos da rodada atual no banco de dados para aquela sala (`TB_SN_VOTES`).
  *   O backend deve transmitir um sinal de reset (`planning_reset`) para todos os clientes na sala.
  *   No frontend, a interface de todos os participantes deve ser atualizada para:
      *   Limpar os votos exibidos.
      *   Resetar o estado `revealed` para `false`.
      *   Habilitar novamente os botões das cartas para que os usuários possam votar.
      *   Limpar a seleção local de cartas do usuário (`selectedCard`).

---

## 6. Módulo: Engajamento e Utilitários (DX)
Funcionalidades para manter o time engajado.

- **[RF-021] Reações Rápidas**  
  O sistema deve permitir o envio de emojis/reações flutuantes sem interromper quem está falando.
  
  **História de Usuário (HU-021): Reações Rápidas**
  Como um participante em uma sala de reunião,
  Eu quero poder enviar emojis/reações rápidas que aparecem flutuando na tela,
  Para expressar meu feedback ou emoção sem interromper a fala de ninguém.
  
  **Pre-condições:**
  *   O usuário está logado e conectado a uma sala de reunião.
  *   O usuário deseja reagir a algo que está sendo dito ou mostrado.
  
  **Pós-condições:**
  *   O emoji/reação escolhido aparece flutuando sobre o VideoCard do usuário que enviou a reação, visível para todos os participantes por um curto período.
  
  **Critérios de Aceite (refletindo o estado atual):**
  *   **Atenção:** A implementação atual **NÃO** inclui um controle de UI para o usuário enviar emojis/reações flutuantes.
  *   O código-fonte define uma lista de `REACTIONS` (emojis) que poderiam ser usados.
  *   O componente `VideoCard` possui a lógica de apresentação para exibir uma reação flutuante com animação, caso ela seja passada via `userReactions` do store.
  *   Contudo, não há nenhum evento `socket.emit` configurado no frontend para enviar uma reação para o backend, nem um componente de UI (botão, menu) para o usuário escolher e disparar uma reação. A funcionalidade de *exibição* existe, mas o *envio* não.

- **[RF-022] Sala de Espera Interativa**  
  O sistema deve fornecer entretenimento (ex: Dino Game) para usuários aguardando o início da reunião ou enquanto esperam outros entrarem.
  
  **História de Usuário (HU-022): Sala de Espera Interativa (Dino Game)**
  Como um participante em uma sala de reunião,
  Eu quero ter acesso a um jogo interativo, como o Dino Game,
  Para me entreter enquanto espero outros participantes ou durante momentos de pausa na reunião.
  
  **Pre-condições:**
  *   O usuário está logado e conectado a uma sala de reunião.
  *   O usuário deseja uma forma de entretenimento na sala.
  
  **Pós-condições:**
  *   O jogo é exibido e jogável na sidebar da sala.
  
  **Critérios de Aceite:**
  *   O componente `DinoGame` deve estar disponível para ser acessado dentro da sala de reunião.
  *   Deve haver uma opção na sidebar (ex: uma aba "Extras") que, quando selecionada, exiba o `DinoGame`.
  *   O `DinoGame` deve ser funcional, permitindo ao usuário jogar e acompanhar sua pontuação.
  *   O acesso ao jogo não deve interromper as funcionalidades principais da reunião (ex: áudio, vídeo se implementado, outros controles).
  *   O jogo pode ser acessado a qualquer momento durante a reunião, não apenas em um estado de "espera".

- **[RF-023] Feedback Sonoro**  
  O sistema deve emitir sons sutis para eventos importantes (fim do timer, entrada de usuário) para alertar participantes que estejam em outra aba.
  
  **História de Usuário (HU-023): Feedback Sonoro**
  Como um participante em uma sala de reunião,
  Eu quero que o sistema emita sons sutis para eventos importantes, mesmo se eu estiver em outra aba do navegador,
  Para me manter atualizado sobre o que está acontecendo na reunião sem ter que olhar constantemente para a tela.
  
  **Pre-condições:**
  *   O usuário está logado e conectado a uma sala de reunião.
  *   O navegador do usuário está em segundo plano ou em outra aba.
  
  **Pós-condições:**
  *   Sons sutis são reproduzidos para eventos específicos, alertando o usuário sobre a atividade na sala.
  
  **Critérios de Aceite (refletindo o estado atual):**
  *   **Atenção:** O sistema emite sons sutis para *alguns* eventos importantes, mas não para todos os especificados na RF.
  *   Um som sutil (`playSynthSound()`) é reproduzido no frontend quando o orador ativo muda durante uma Daily Scrum (`daily_state_update`).
  *   **Não há som implementado** para "entrada de usuário" ou "saída de usuário"; apenas uma notificação toast é exibida para esses eventos.
  *   **Não há som implementado** quando o cronômetro regressivo chega ao fim (`timer_end`). Embora o backend emita o evento `timer_end`, o frontend atualmente não reproduz um som em resposta a ele.
  *   A função `playSynthSound` está disponível em `frontend/src/utils/soundEngine.js` e configurada para diferentes tipos de sons.

---

## 7. Módulo: Gestão de Cerimônias por Sprint
Gerenciamento do ciclo de vida das cerimônias atrelado a cada sprint.

- **[RF-029] Gestão de Cerimônias por Sprint**
  O sistema deve permitir que as cerimônias sejam criadas, visualizadas, editadas e gerenciadas de forma independente para cada sprint, garantindo que o ciclo de vida das cerimônias esteja vinculado à sprint à qual pertencem.
  
  **História de Usuário (HU-029): Gestão de Cerimônias por Sprint**
  Como um usuário com perfil de administrador,
  Eu quero poder criar, visualizar e gerenciar as cerimônias associadas a cada Sprint,
  Para organizar e acompanhar o ciclo de vida das reuniões da equipe de forma estruturada.
  
  **Pre-condições:**
  *   O usuário está logado na aplicação com perfil de administrador.
  *   Uma Sprint já foi criada.
  
  **Pós-condições:**
  *   As cerimônias podem ser criadas (automaticamente ou manualmente) e associadas a uma Sprint específica.
  *   As cerimônias de uma Sprint podem ser visualizadas em uma lista.
  *   O status de uma cerimônia pode ser marcado como "COMPLETED".
  *   O ciclo de vida das cerimônias está fortemente vinculado à sua Sprint pai.
  
  **Critérios de Aceite (refletindo o estado atual):**
  *   **Criação:**
      *   Ao criar uma nova Sprint, cerimônias padrão (Planning, Daily Scrum, Review, Retrospective) são automaticamente geradas e associadas a ela.
      *   É possível criar novas cerimônias manualmente para uma Sprint específica através de um modal na `CeremonyDashboard.jsx`, selecionando um tipo de cerimônia padrão ou inserindo um nome customizado, e definindo descrição, data e status inicial.
  *   **Visualização:**
      *   A `CeremonyDashboard.jsx` deve exibir uma lista de todas as cerimônias associadas a uma Sprint, mostrando nome, data e status.
      *   Deve haver opções para "Iniciar Reunião" (para cerimônias agendadas) ou "Ver Detalhes" (para cerimônias concluídas).
  *   **Edição:**
      *   **Atenção:** Não há funcionalidade de UI ou API para *editar* os detalhes de uma cerimônia existente (ex: alterar nome, descrição, data) após sua criação, além de alterar seu status para "COMPLETED".
  *   **Gerenciamento e Vínculo:**
      *   As cerimônias são vinculadas a uma Sprint através de uma chave estrangeira (`ID_SPRINT`) na tabela `TB_SN_CERIMONIAS`.
      *   A exclusão de uma Sprint deve automaticamente apagar todas as cerimônias associadas (devido ao `ON DELETE CASCADE`).
      *   É possível marcar uma cerimônia como "COMPLETED" através de um endpoint específico (`/api/ceremonies/:ceremonyId/complete`).

- **[RF-032] Criação Automática de Cerimônias**
  Ao criar uma nova sprint, o sistema deve gerar automaticamente as seguintes cerimônias padrão:
  - Uma "Planning" na data de início da sprint.
  - Uma "Review" e uma "Retrospective" na data de término da sprint.
  - Uma "Daily Scrum" para cada dia útil (segunda a sexta-feira) dentro do período da sprint.
  
  **História de Usuário (HU-032): Criação Automática de Cerimônias da Sprint**
  Como um usuário com perfil de administrador ao criar uma nova Sprint,
  Eu espero que as cerimônias padrão do Scrum (Planning, Review, Retrospective, Daily Scrums) sejam criadas automaticamente e associadas a essa Sprint,
  Para agilizar o planejamento e garantir que todas as cerimônias essenciais sejam agendadas corretamente de acordo com o período da Sprint.
  
  **Pre-condições:**
  *   O usuário está logado na aplicação com perfil de administrador.
  *   O usuário acabou de criar uma nova Sprint com sucesso, definindo suas datas de início e término.
  
  **Pós-condições:**
  *   As cerimônias padrão do Scrum são automaticamente criadas e associadas à nova Sprint no banco de dados (`TB_SN_CERIMONIAS`).
  *   As datas das cerimônias são definidas de acordo com as datas de início e término da Sprint.
  
  **Critérios de Aceite:**
  *   Ao criar uma nova Sprint, o backend deve gerar automaticamente as seguintes cerimônias:
      *   Uma cerimônia "Planning" com `dt_inicio` igual à `startDate` da Sprint.
      *   Uma cerimônia "Review" com `dt_inicio` igual à `endDate` da Sprint.
      *   Uma cerimônia "Retrospective" com `dt_inicio` igual à `endDate` da Sprint.
      *   Uma cerimônia "Daily Scrum" para cada dia útil (segunda a sexta-feira) compreendido entre a `startDate` e `endDate` da Sprint (inclusive).
  *   Todas as cerimônias criadas automaticamente devem ter `st_status` como 'Scheduled'.
  *   As cerimônias devem ser inseridas na tabela `TB_SN_CERIMONIAS` e vinculadas à `ID` da nova Sprint através do `ID_SPRINT`.
  *   As durações padrão definidas no backend (`ceremonyDurations`) devem ser aplicadas a cada tipo de cerimônia (ex: Planning 480 min, Daily Scrum 15 min).

---

## 8. Módulo: Usabilidade e Auto-explicação (UX/Onboarding)
Funcionalidades para guiar o usuário e explicar termos técnicos do Scrum.

- **[RF-024] Dropdown de Cerimônias Padrão**
  O sistema deve, ao criar uma nova cerimônia, oferecer um campo de seleção (dropdown) com as cerimônias Scrum padrão (Planning, Daily Scrum, Review, Retrospective) e uma opção "Outra" para nomes customizados.
  
  **História de Usuário (HU-024): Dropdown de Cerimônias Padrão**
  Como um usuário ao criar uma nova cerimônia para uma Sprint,
  Eu quero ter um campo de seleção (dropdown) com as cerimônias Scrum padrão e uma opção para "Outra",
  Para que eu possa facilmente agendar os tipos mais comuns de reuniões ou criar uma cerimônia com um nome customizado.
  
  **Pre-condições:**
  *   O usuário está logado na aplicação.
  *   O usuário está na `CeremonyDashboard.jsx` de uma Sprint e abre o modal "Criar Nova Cerimônia".
  
  **Pós-condições:**
  *   O dropdown de seleção de tipo de cerimônia é exibido com as opções padrão e "Outra".
  *   Ao selecionar "Outra", um campo de texto adicional para nome customizado é apresentado.
  
  **Critérios de Aceite:**
  *   O modal "Criar Nova Cerimônia" deve conter um dropdown para "Tipo de Cerimônia".
  *   Este dropdown deve incluir as opções: "Sprint Planning", "Daily Scrum", "Sprint Review", e "Sprint Retrospective" (conforme definido em `frontend/src/data/scrumCeremonies.js`).
  *   Além das opções padrão, o dropdown deve incluir uma opção "Outra".
  *   Ao selecionar a opção "Outra", um campo de input de texto adicional deve aparecer (`InputField`) para o usuário digitar um nome customizado para a cerimônia.

- **[RF-025] Descrição Automática de Cerimônias**
  Ao selecionar uma cerimônia padrão no dropdown, o sistema deve preencher automaticamente o campo de descrição com um texto explicativo sobre o propósito daquela cerimônia, baseado nas boas práticas do Scrum.
  
  **História de Usuário (HU-025): Descrição Automática de Cerimônias**
  Como um usuário ao criar uma nova cerimônia para uma Sprint,
  Eu quero que o campo de descrição seja preenchido automaticamente com um texto explicativo ao selecionar uma cerimônia padrão,
  Para entender rapidamente o propósito daquela cerimônia e as melhores práticas do Scrum, economizando tempo e garantindo consistência.
  
  **Pre-condições:**
  *   O usuário está logado na aplicação.
  *   O usuário está na `CeremonyDashboard.jsx` de uma Sprint e abre o modal "Criar Nova Cerimônia".
  *   O usuário seleciona uma das cerimônias Scrum padrão no dropdown.
  
  **Pós-condições:**
  *   O campo "Descrição" do formulário é automaticamente preenchido com a descrição correspondente à cerimônia selecionada.
  *   Se "Outra" for selecionada, o campo de descrição fica vazio para preenchimento manual.
  
  **Critérios de Aceite:**
  *   Ao selecionar uma cerimônia padrão (ex: "Sprint Planning", "Daily Scrum", etc.) no dropdown "Tipo de Cerimônia", o campo "Descrição" (`TextareaField`) deve ser preenchido automaticamente com o texto explicativo daquela cerimônia, conforme definido em `frontend/src/data/scrumCeremonies.js`.
  *   O texto preenchido deve ser baseado nas boas práticas do Scrum para a cerimônia selecionada.
  *   Se a opção "Outra" for selecionada, o campo "Descrição" deve ser limpo, permitindo que o usuário digite uma descrição customizada.
  *   O preenchimento automático deve ocorrer em tempo real após a seleção do dropdown.

- **[RF-026] Descrições de Status da Sprint**
  Na tela de edição de uma sprint, o sistema deve exibir uma breve descrição do que cada status da sprint (ex: PLANNING, IN_PROGRESS, COMPLETED) significa, ajudando o usuário a escolher a opção correta.
  
  **História de Usuário (HU-026): Descrições de Status da Sprint**
  Como um usuário com perfil de administrador ao editar uma Sprint,
  Eu quero ver uma breve descrição do significado de cada status da Sprint,
  Para me ajudar a selecionar o status correto e garantir que a Sprint reflita seu estado atual com precisão.
  
  **Pre-condições:**
  *   O usuário está logado na aplicação com perfil de administrador.
  *   O usuário está editando uma Sprint existente (o modal de edição está aberto).
  
  **Pós-condições:**
  *   Uma descrição clara do status selecionado é exibida abaixo do campo de seleção de status.
  
  **Critérios de Aceite:**
  *   No modal de edição de Sprint (no `SprintDashboard.jsx`), abaixo do dropdown de seleção de "Status", uma descrição explicativa para o status atualmente selecionado deve ser exibida (`StatusDescription` component).
  *   Esta descrição deve mudar dinamicamente conforme o usuário seleciona diferentes opções no dropdown de status (PLANNING, IN_PROGRESS, COMPLETED, CANCELLED).
  *   As descrições devem ser concisas e baseadas no contexto do Scrum.

- **[RF-027] Descrição do Conceito de Sprint**
  Na tela de criação de uma nova sprint, o sistema deve exibir uma breve explicação do que é uma "Sprint", auxiliando usuários menos familiarizados com a metodologia.
  
  **História de Usuário (HU-027): Descrição do Conceito de Sprint**
  Como um usuário ao criar uma nova Sprint,
  Eu quero ver uma breve explicação do conceito de "Sprint",
  Para que eu possa entender melhor a metodologia Scrum e preencher os campos de forma mais informada.
  
  **Pre-condições:**
  *   O usuário está logado na aplicação.
  *   O usuário está na aba "Nova Sprint" do lobby (`frontend/src/pages/Lobby.jsx`).
  
  **Pós-condições:**
  *   Uma explicação concisa sobre o que é uma Sprint é exibida na tela, auxiliando na compreensão.
  
  **Critérios de Aceite:**
  *   Na aba "Nova Sprint" do lobby, abaixo do campo de "Título da Sprint", deve haver um texto explicativo claro e conciso sobre o conceito de "Sprint".
  *   Este texto deve ser visível para o usuário ao interagir com o formulário de criação de Sprint.

- **[RF-028] Descrição do Conceito de Meta da Sprint**
  Similarmente ao requisito anterior, o sistema deve explicar o que é a "Meta da Sprint" (Sprint Goal) no local onde o usuário precisa preenchê-la, incentivando a escrita de metas mais eficazes.
  
  **História de Usuário (HU-028): Descrição do Conceito de Meta da Sprint**
  Como um usuário ao criar uma nova Sprint,
  Eu quero ver uma breve explicação do conceito de "Meta da Sprint",
  Para que eu possa entender o que é esperado e escrever uma meta clara e eficaz.
  
  **Pre-condições:**
  *   O usuário está logado na aplicação.
  *   O usuário está na aba "Nova Sprint" do lobby (`frontend/src/pages/Lobby.jsx`).
  
  **Pós-condições:**
  *   Uma explicação concisa sobre o que é a Meta da Sprint é exibida na tela, incentivando a criação de metas de alta qualidade.
  
  **Critérios de Aceite:**
  *   Na aba "Nova Sprint" do lobby, abaixo do campo de input (`InputTextarea`) para "Meta da Sprint", deve haver um texto explicativo claro e conciso sobre o conceito de "Meta da Sprint".
  *   Este texto deve ser visível para o usuário ao interagir com o campo de preenchimento da meta.
  *   A explicação deve ser relevante para as boas práticas do Scrum.
