# Sprint-Nexus Backend

Este é o backend do projeto Sprint-Nexus, responsável por gerenciar a lógica de negócio, a comunicação em tempo real e a persistência de dados.

## ✨ Funcionalidades

- **API RESTful** para gerenciamento de Sprints e Cerimônias.
- **Comunicação em Tempo Real** com WebSockets para funcionalidades interativas.
- **Integração com Banco de Dados** para armazenamento de dados.

## 🛠️ Tecnologias Utilizadas

- **Node.js**: Ambiente de execução do servidor.
- **Express.js**: Framework para criação da API.
- **Socket.IO**: Biblioteca para comunicação em tempo real.
- **OracleDB**: Para conexão com o banco de dados Oracle.

---

## 🚀 Começando

Siga estas instruções para configurar e executar o projeto em seu ambiente local.

### 📋 Pré-requisitos

- [Node.js](https://nodejs.org/en/) (versão 14 ou superior)
- [NPM](https://www.npmjs.com/) (geralmente vem com o Node.js)
- Acesso a uma instância do **Oracle Database**.

### ⚙️ Instalação

1.  **Clone o repositório:**
    ```bash
    git clone <url-do-seu-repositorio>
    ```

2.  **Navegue até a pasta do backend:**
    ```bash
    cd sprint-nexus/backend
    ```

3.  **Instale as dependências:**
    ```bash
    npm install
    ```

### 🔧 Configuração do Ambiente

1.  Crie um arquivo chamado `.env` na raiz da pasta `backend`.

2.  Adicione as seguintes variáveis de ambiente ao arquivo `.env`, substituindo pelos dados de acesso ao seu banco de dados Oracle:

    ```env
    # Credenciais do Oracle Database
    DB_USER=seu_usuario_do_banco
    DB_PASSWORD=sua_senha_do_banco
    DB_CONNECT_STRING=string_de_conexao_do_banco
    ```

### 🗄️ Configuração do Banco de Dados

Em vez de executar um script SQL manualmente, o projeto agora usa um sistema de **migrações** para gerenciar o banco de dados.

1.  **Execute o script de migração:**
    ```bash
    npm run migrate
    ```
    Este comando irá criar e atualizar as tabelas do banco de dados automaticamente.

### ▶️ Executando a Aplicação

Para iniciar o servidor em modo de desenvolvimento (com reinicialização automática), execute:

```bash
npm start
```

O servidor estará em execução no endereço `http://localhost:3002`.

---

## 📡 API e WebSockets

### Endpoints da API

- **Sprints:**
  - `POST /api/sprints`: Cria uma nova sprint.
  - `GET /api/sprints`: Retorna a lista de todas as sprints.
  - `GET /api/sprints/:id`: Retorna os dados de uma sprint específica.
  - `PUT /api/sprints/:id`: Atualiza uma sprint.
  - `DELETE /api/sprints/:id`: Deleta uma sprint.

- **Cerimônias:**
  - `POST /api/sprints/:sprintId/ceremonies`: Cria uma nova cerimônia para uma sprint.
  - `GET /api/sprints/:sprintId/ceremonies`: Retorna a lista de cerimônias de uma sprint.

- **Salas:**
  - `POST /api/rooms`: Cria uma nova sala de reunião.

### Eventos do Socket.IO

O servidor utiliza os seguintes eventos para a comunicação em tempo real:

- **Conexão:**
  - `join_room`: Um usuário entra em uma sala específica.
- **Timer:**
  - `start_timer`: Inicia o cronômetro para todos na sala.
  - `timer_update`: Emite a cada segundo o tempo restante.
  - `timer_end`: Notifica quando o tempo acaba.
- **Votação:**
  - `vote_card`: Um usuário registra seu voto.
  - `votes_update`: Atualiza os votos na sala (sem revelar).
  - `reveal_votes`: Revela os votos de todos os participantes.
  - `reset_votes`: Limpa todos os votos da rodada.
- **Interação:**
  - `reaction`: Envia uma reação (emoji) de um usuário para os outros na sala.