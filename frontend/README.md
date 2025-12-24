# SprintNexus

## 🚀 Sobre o Projeto

O SprintNexus é uma aplicação de videoconferência inovadora, projetada especificamente para equipes que utilizam metodologias Ágeis e Scrum. Diferente de ferramentas de reunião genéricas, o SprintNexus integra funcionalidades essenciais para as cerimônias de Scrum diretamente na interface da chamada de vídeo, criando um ambiente de trabalho colaborativo, focado e eficiente.

O objetivo central do sistema é ser uma plataforma "tudo-em-um" para rituais de Scrum, eliminando a necessidade de alternar entre múltiplas ferramentas e permitindo que as equipes se concentrem no que realmente importa: a comunicação e o planejamento ágil.

## ✨ Funcionalidades Principais

-   **Sistema de Autenticação Completo:**
    -   Registro de usuários padrão.
    -   Registro de Administradores através de uma chave de segurança.
    -   Login e autenticação baseada em Token (JWT) para acesso a rotas protegidas.

-   **Videoconferência de Alta Qualidade:** Comunicação por vídeo e áudio em tempo real com controles individuais de microfone e câmera.

-   **Gerenciamento de Sprints e Reuniões:**
    -   **Visualização de Sprints:** Visualize todas as sprints ativas e passadas em um lobby central.
    -   **Múltiplas Reuniões por Sprint:** Inicie várias cerimônias de Scrum (Daily, Review, etc.) dentro de uma mesma Sprint, reutilizando o planejamento.
    -   **Planejamento de Novas Sprints:** Ferramenta para criar novas Sprints, definindo título, duração, datas e, mais importante, a Meta da Sprint (Sprint Goal).
    -   **Reunião Rápida:** Crie uma sala de conferência instantânea para discussões que não precisam ser associadas a uma Sprint.

-   **Painel de Administração:**
    -   **Gerenciamento de Usuários:** Administradores podem visualizar, promover outros usuários a administradores e deletar contas existentes.

-   **Ferramentas de Scrum Integradas:**
    -   **Alternador de Modo de Reunião:** Alterne facilmente entre os modos "Reunião Padrão", "Daily Scrum" e "Planning Poker" através da barra de controles principal.
    -   **Modo "Daily Scrum":** Um cronômetro compartilhado em tempo real para manter as reuniões diárias focadas e dentro do tempo.
    -   **Modo "Planning Poker" Funcional:**
        -   Sistema de votação interativo e sincronizado.
        -   Feedback visual em tempo real de quem já votou.
        -   Revelação dos votos de forma simultânea para todos os participantes, com os resultados exibidos diretamente sobre o vídeo de cada um.
        -   Opção de reiniciar para novas rodadas de votação.

-   **Engajamento da Equipe:**
    -   **Reações com Emojis:** Expresse-se de forma não verbal durante a reunião.
    -   **Dino Game:** Um jogo "endless runner" integrado para momentos de descontração.

-   **Usabilidade e Onboarding:**
    -   **Dropdown de Cerimônias Padrão:** Ao criar uma nova cerimônia, um campo de seleção oferece as cerimônias Scrum padrão, facilitando a escolha.
    -   **Descrição Automática de Cerimônias:** Ao selecionar uma cerimônia, sua descrição é preenchida automaticamente, educando o time sobre o propósito de cada ritual.
    -   **Textos de Apoio:** Explicações claras e diretas sobre o que é uma "Sprint" e uma "Meta da Sprint" são exibidas durante a criação de uma nova sprint, auxiliando na compreensão dos termos.

## 🛠️ Tecnologias Utilizadas

O frontend do SprintNexus é construído com as seguintes tecnologias:

-   **React:** Biblioteca para construção da interface de usuário.
-   **Vite:** Ferramenta de build para um desenvolvimento rápido e otimizado.
-   **Zustand:** Gerenciador de estado global, leve e poderoso.
-   **React Router:** Para gerenciamento de rotas e navegação na aplicação.
-   **Socket.IO Client:** Para comunicação em tempo real (Planning Poker, cronômetro).
-   **Tailwind CSS:** Framework de CSS para estilização rápida e responsiva.
-   **ESLint:** Para garantir a qualidade e a padronização do código.

## 🏁 Como Começar

Siga os passos abaixo para executar o projeto em seu ambiente de desenvolvimento local.

### Pré-requisitos

-   Node.js (versão 18 ou superior)
-   npm (geralmente instalado com o Node.js)

### Instalação

1.  Clone o repositório para sua máquina local.
2.  Navegue até o diretório `frontend`:
    ```sh
    cd frontend
    ```
3.  Instale as dependências do projeto:
    ```sh
    npm install
    ```

### Executando a Aplicação

**Importante:** Antes de iniciar o frontend, certifique-se de que o servidor do **backend** também esteja em execução em outro terminal, pois o frontend depende dele para todas as chamadas de API e autenticação.

1.  Após a instalação das dependências, inicie o servidor de desenvolvimento:
    ```sh
    npm run dev
    ```
2.  Abra seu navegador e acesse `http://localhost:5173` (ou a porta indicada no seu terminal).

## 📂 Estrutura de Pastas

A estrutura de arquivos do frontend é organizada da seguinte forma para garantir escalabilidade e manutenção:

```
src/
├── assets/         # Imagens, ícones e outros arquivos estáticos
├── components/     # Componentes React reutilizáveis
│   ├── Game/       # Componentes relacionados ao Dino Game
│   ├── Meeting/    # Componentes da sala de reunião (vídeo, controles)
│   ├── Sidebar/    # Componentes da barra lateral
│   └── UI/         # Componentes genéricos de UI (botões, etc.)
├── data/           # Dados mockados e constantes (ex: cartas do poker)
├── hooks/          # Hooks customizados do React (ex: useUsers)
├── pages/          # Componentes que representam as páginas da aplicação (Lobby, Room)
├── utils/          # Funções utilitárias (ex: soundEngine)
├── App.css         # Estilos globais para o App
├── App.jsx         # Componente principal que gerencia as rotas e o estado geral
├── index.css       # Estilos CSS globais
└── main.jsx        # Ponto de entrada da aplicação React
```