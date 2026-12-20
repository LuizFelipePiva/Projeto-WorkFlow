# Workflow — Plataforma para freelancers

O Workflow é uma aplicação web que aproxima freelancers e contratantes. A plataforma permite publicar vagas, acompanhar candidaturas, selecionar profissionais, conversar pelo chat e registrar a conclusão e a avaliação dos projetos.

## Funcionalidades

### Freelancer

- Criar conta com CPF, telefone, e-mail e senha, e entrar na plataforma.
- Consultar vagas abertas, pesquisar por título e filtrar por categoria.
- Candidatar-se a vagas sem duplicar a candidatura, acompanhar o status ou removê-la.
- Manter currículo com área de atuação, descrição, telefone, habilidades e cursos.
- Consultar o perfil próprio com CPF e dados profissionais.
- Conversar com contratantes e receber notificações de novas mensagens.
- Consultar projetos concluídos e avaliações recebidas.

### Contratante

- Criar conta com CNPJ, telefone, e-mail e senha.
- Criar, editar e excluir vagas com categoria, remuneração, local, prazo, descrição e requisitos.
- Acompanhar no painel quantas vagas estão abertas, expiradas ou concluídas.
- Consultar candidatos e seus perfis, aprovar ou recusar candidaturas. Ao aprovar um candidato, as demais candidaturas da vaga são recusadas.
- Consultar o perfil próprio com CNPJ e resumo das vagas e contratações.
- Conversar com candidatos pelo chat.
- Concluir projetos com um freelancer aprovado e registrar uma avaliação.
- Ver no perfil um resumo com vagas cadastradas, vagas concluídas, freelancers distintos contratados e valores de projetos concluídos. A contagem de vagas concluídas, de freelancers distintos e a soma do campo `salary` consideram somente vagas com `flag_status = 1`; o número de vagas cadastradas inclui todos os status. A aplicação não registra pagamentos efetivos.

### Recursos gerais

- Autenticação com JWT e permissões conforme o tipo de conta.
- Redefinição de senha por e-mail usando link temporário, válido por 15 minutos.
- Chat em tempo real com histórico persistido no MySQL.
- Notificações de novas mensagens com leitura individual ou em lote, sincronizadas entre abas.
- Página privada “Como funciona”, com orientações para cada tipo de conta.
- Navegação lateral adaptada ao tipo de conta, que pode ser expandida ou fixada.

## Fluxo principal

1. O freelancer completa o currículo e se candidata a uma vaga aberta.
2. O contratante analisa os candidatos, conversa com eles e aprova uma candidatura. As demais candidaturas da vaga são recusadas automaticamente.
3. Os participantes conversam pelo chat vinculado à vaga.
4. Após a entrega do projeto, o contratante conclui a vaga e registra uma avaliação de 1 a 5 estrelas.
5. O freelancer consulta o projeto concluído e sua avaliação. As métricas do perfil do contratante são atualizadas com base nas vagas concluídas.

## Tecnologias

- **Frontend:** React, Vite, Tailwind CSS, React Router, Axios, Socket.IO Client.
- **Backend:** Node.js, Express, Socket.IO, MySQL (`mysql2`), JWT, bcrypt e Nodemailer.

## Estrutura

```text
.
├── backend/
│   ├── src/
│   │   ├── features/       # Auth, ForgotPassword, Jobs, AppliedJobs, Profile, Chat e Notifications
│   │   ├── shared/         # Banco de dados e middlewares comuns
│   │   └── app.js          # Configura Express, rotas e Socket.IO
│   ├── scripts/            # Scripts de preparação do banco
│   ├── test/               # Teste de integração do chat
│   └── sql/                # SQL complementar para notificações e chat
└── frontend/
    └── src/
        ├── features/       # Páginas e componentes por funcionalidade
        ├── shared/         # Layout e componentes compartilhados
        ├── services/       # Cliente HTTP e conexão do chat
        └── App.jsx         # Rotas da aplicação
```

As regras e rotas HTTP do backend ficam em `backend/src/features/<Feature>`. O chat usa serviços para as regras de negócio e eventos Socket.IO para a comunicação em tempo real. No frontend, as páginas ficam organizadas por funcionalidade e as rotas são definidas em `frontend/src/App.jsx`.

## Pré-requisitos

- Node.js 20.19 ou superior, ou 22.12 ou superior.
- npm.
- MySQL e um banco configurado para a aplicação.
- Uma conta SMTP para habilitar a recuperação de senha por e-mail.

## Configuração

Instale as dependências separadamente em cada aplicação:

```bash
cd backend
npm install
cd ../frontend
npm install
```

Crie os arquivos de ambiente a partir dos exemplos. No PowerShell, a partir da raiz do repositório:

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

No macOS, Linux ou Git Bash, use `cp` no lugar de `Copy-Item`.

### Backend

Preencha `backend/.env`:

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=sua_senha
DB_NAME=nome_do_banco
JWT_SECRET=gere_uma_chave_secreta_longa
FRONTEND_URLS=http://localhost:5173,http://127.0.0.1:5173
FRONTEND_URL=http://localhost:5173
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=seu-email@gmail.com
SMTP_PASS=sua_senha_de_aplicativo
SMTP_FROM=seu-email@gmail.com
```

- `FRONTEND_URLS` aceita origens separadas por vírgula e controla as origens permitidas para o Socket.IO.
- `FRONTEND_URL` é usada para criar o link enviado no e-mail de redefinição de senha.
- Para Gmail, use uma senha de aplicativo em `SMTP_PASS`, não a senha normal da conta.
- Nunca versione os arquivos `.env` nem compartilhe seus segredos.

### Frontend

O `frontend/.env` deve apontar para a URL completa do backend:

```env
VITE_API_URL=http://localhost:3000
```

Se o endereço mudar, reinicie o Vite. A configuração também é usada pelo cliente do chat.

## Banco de dados

O repositório **não inclui um script de criação do schema principal**. Antes de iniciar a aplicação, configure o banco com as tabelas usadas pelo sistema, incluindo `users`, `vagas`, `vagas_requisitos`, `vagas_aplicadas`, `perfil_freelancer`, `perfil_freelancer_habilidades`, `perfil_freelancer_curso`, `conversa` e `mensagem`.

A recuperação de senha também requer a tabela `password_resets`. Um schema compatível com o backend é:

```sql
CREATE TABLE IF NOT EXISTS password_resets (
  idpassword_resets INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id_password_reset INT NOT NULL,
  token_hash CHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at DATETIME NOT NULL,
  UNIQUE KEY uq_password_resets_token (token_hash),
  KEY idx_password_resets_user (user_id_password_reset),
  CONSTRAINT fk_password_resets_user
    FOREIGN KEY (user_id_password_reset) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
```

Com o schema principal criado e as variáveis do backend configuradas, prepare a tabela de notificações:

```bash
cd backend
npm run db:notifications
```

Esse comando aplica `backend/sql/notifications.sql` sem apagar notificações existentes. O script pressupõe que `users` e `conversa` já existam.

`backend/sql/chat-websocket.sql` é uma migração **opcional para bancos antigos** cujas chaves `conversa.id_conversa` ou `mensagem.id_mensagem` ainda não usam `AUTO_INCREMENT`. Não a execute em bancos que já estejam configurados corretamente.

## Executar em desenvolvimento

Abra um terminal para o backend:

```bash
cd backend
npm run dev
```

A API e o Socket.IO ficam disponíveis na porta configurada em `PORT` (por padrão `http://localhost:3000`). A rota `GET /` responde `Api rodando`.

Em outro terminal, inicie o frontend:

```bash
cd frontend
npm run dev
```

Acesse o endereço exibido pelo Vite; normalmente é `http://localhost:5173`.

## Rotas do frontend

| Rota | Tela |
|---|---|
| `/` | Login |
| `/login` | Login |
| `/register` | Cadastro |
| `/reset-password` | Redefinição de senha pelo link enviado por e-mail |
| `/dashboard` | Página inicial conforme o tipo de conta |
| `/jobs` | Vagas do contratante |
| `/jobs/create` | Criação de vaga |
| `/jobs/:jobId/candidatos/:userId/perfil` | Perfil de candidato |
| `/curriculum` | Currículo do freelancer |
| `/vagas-aplicadas` | Candidaturas do freelancer |
| `/projetos-concluidos` | Projetos concluídos do freelancer |
| `/chat` | Conversas |
| `/perfil` | Perfil da conta |
| `/como-funciona` | Apresentação do funcionamento da plataforma |

## API HTTP principal

As rotas privadas exigem `Authorization: Bearer <token>`. O cliente Axios do frontend adiciona o token automaticamente.

### Autenticação

| Método | Caminho | Ação |
|---|---|---|
| `POST` | `/auth/register` | Cadastrar usuário |
| `POST` | `/auth/login` | Entrar |
| `GET` | `/auth/me` | Consultar sessão atual |
| `POST` | `/auth/forgot-password` | Solicitar link de redefinição |
| `POST` | `/auth/reset-password` | Salvar nova senha |

### Perfil

| Método | Caminho | Ação |
|---|---|---|
| `GET` | `/profile/me` | Consultar dados pessoais, currículo, avaliações e estatísticas do contratante |
| `GET` | `/profile/freelancer` | Consultar currículo do freelancer |
| `PUT` | `/profile/freelancer` | Salvar currículo do freelancer |

### Vagas e candidaturas

| Método | Caminho | Ação |
|---|---|---|
| `GET` | `/jobs/allJobs` | Listar vagas abertas |
| `POST` | `/jobs/createJob` | Criar vaga |
| `GET` | `/jobs/myJobs` | Listar vagas do contratante autenticado |
| `GET` | `/jobs/completed` | Listar projetos concluídos do freelancer autenticado |
| `GET` | `/jobs/:id_vagas/candidates` | Listar candidatos da vaga |
| `PATCH` | `/jobs/:id_vagas/candidates/:idvagas_aplicadas/status` | Aprovar ou recusar candidatura |
| `POST` | `/jobs/:id_vagas/apply` | Candidatar-se a uma vaga |
| `PATCH` | `/jobs/:id_vagas/complete` | Concluir vaga e registrar avaliação |
| `PUT` | `/jobs/:id_vagas` | Editar vaga |
| `DELETE` | `/jobs/:id_vagas` | Excluir vaga |
| `GET` | `/vagas/minhasVagas` e `/vagas/minhasVagas/:id_usuario` | Consultar candidaturas do freelancer autenticado |
| `DELETE` | `/vagas/minhasVagas/removerCandidatura/:idvagas_aplicadas` | Remover candidatura |

## Chat e notificações

O Socket.IO compartilha o servidor HTTP do backend e usa o caminho padrão `/socket.io/`. O cliente conecta usando o transporte WebSocket e envia o JWT em `auth.token`.

Eventos de chat enviados pelo cliente:

```text
chat:conversations:list
chat:conversations:create
chat:messages:list
chat:messages:send
chat:conversations:delete
```

Eventos de notificação enviados pelo cliente:

```text
notifications:list
notifications:read
notifications:read-all
```

As operações solicitadas com confirmação retornam `{ ok: true, data }` ou `{ ok: false, error }`. Eventos de mensagem, conversa e notificação são enviados apenas aos usuários relacionados à operação. O histórico de mensagens e o estado das notificações são persistidos no MySQL.

Eventos emitidos pelo servidor para sincronizar os participantes:

```text
chat:message:created
chat:conversations:changed
chat:conversation:deleted
notification:created
notification:read
notifications:changed
```

## Testes e qualidade

O roteiro dos testes manuais, o escopo dos testes automatizados e as instruções de execução estão em [docs/testes.md](docs/testes.md).

Backend, a partir de `backend/`:

```bash
npm test
```

O teste de integração do chat usa as variáveis `DB_HOST`, `DB_USER` e `DB_PASSWORD` para criar e remover um banco temporário `chat_ws_test_*`. Use uma instância de teste e um usuário MySQL com permissões de criação e remoção de bancos; não execute esse teste com credenciais de produção.

Frontend, a partir de `frontend/`:

```bash
npm run test:chat
npm run lint
npm run build
```

## Problemas comuns

- **Erro de conexão com MySQL:** confirme que o serviço está ativo e revise `DB_HOST`, `DB_USER`, `DB_PASSWORD` e `DB_NAME`.
- **`JWT_SECRET nao configurado`:** confirme que `backend/.env` existe e contém `JWT_SECRET`.
- **Frontend não alcança a API:** confirme `VITE_API_URL` e reinicie o Vite após editar o arquivo.
- **Chat não conecta:** confirme que o backend está ativo, que a origem do frontend está em `FRONTEND_URLS` e que ambos usam o mesmo endereço do backend.
- **Recuperação de senha não envia e-mail:** revise as variáveis `SMTP_*`, a senha de aplicativo e a configuração da tabela `password_resets`.
- **Sessão expirada:** entre novamente para receber um token válido.
