# Testes da plataforma WorkFlow

Esta página descreve os testes funcionais registrados no relatório e os testes automatizados disponíveis no repositório. Os cenários manuais da Tabela 4 do relatório verificam fluxos da plataforma; os testes automatizados cobrem especificamente o estado do chat no frontend e a comunicação de chat e notificações no backend.

## Verificações manuais

Os casos abaixo foram registrados como testes manuais, executados na plataforma com os perfis de usuário aplicáveis. A coluna de resultado reproduz o resultado informado na Tabela 4 do relatório.

| Caso | Procedimento para reproduzir | Resultado esperado e registrado |
| --- | --- | --- |
| 01 — E-mail já cadastrado | Tentar cadastrar uma conta usando um e-mail que já pertence a uma conta existente. | O cadastro é recusado com uma mensagem de erro. |
| 02 — Rota privada sem autenticação | Acessar uma tela privada sem uma sessão autenticada. | O usuário é redirecionado para o login. |
| 03 — Edição de vaga de outro contratante | Autenticar como um contratante e tentar editar uma vaga pertencente a outro contratante. | A operação é recusada. |
| 04 — Candidatura duplicada | Como freelancer, candidatar-se a uma vaga e tentar enviar outra candidatura para a mesma vaga. | A segunda candidatura é recusada. |
| 05 — Aprovação de candidato | Como contratante, aprovar um candidato de uma vaga com outras candidaturas pendentes. | O candidato escolhido é aprovado, os demais são recusados e a vaga fica vinculada ao candidato selecionado. |
| 06 — Mensagem em tempo real | Manter a conversa aberta em contas participantes e enviar uma mensagem enquanto o destinatário está conectado. | A mensagem aparece sem recarregar a página. |
| 07 — Leitura de notificação | Marcar uma notificação como lida e recarregar a página. | A notificação continua marcada como lida. |

O relatório registra os cenários e seus resultados, mas não informa data de execução, navegador, dados de teste ou evidências de cada tentativa. Esses detalhes só devem ser acrescentados se puderem ser confirmados.

## Testes automatizados

Os testes automatizados usam o executor de testes integrado ao Node.js (`node:test`). Execute cada conjunto a partir da pasta indicada.

### Backend: chat, WebSocket e notificações

Na pasta `backend/`, execute:

```bash
npm test
```

O script está em [`backend/package.json`](../backend/package.json) e executa [`chat.integration.test.js`](../backend/test/chat.integration.test.js). O teste sobe um servidor Socket.IO local e verifica autenticação e origem permitida, criação e reutilização concorrente de conversas, autorização dos participantes, persistência e entrega de mensagens, notificações, validação de entradas, histórico, concorrência, exclusão da conversa e expiração do token.

Esse teste precisa das variáveis `DB_HOST`, `DB_USER` e `DB_PASSWORD` para acessar um servidor MySQL. Ele cria um banco descartável com nome `chat_ws_test_*`, monta nele as tabelas e dados necessários e tenta removê-lo ao final. Use um usuário de teste com permissões para criar e remover bancos em uma instância de teste; não use credenciais de produção.

### Frontend: estado do chat

Na pasta `frontend/`, execute:

```bash
npm run test:chat
```

O script está em [`frontend/package.json`](../frontend/package.json) e executa [`chatState.test.js`](../frontend/src/features/Chat/state/chatState.test.js). Os quatro casos verificam a combinação do histórico com mensagens ao vivo sem duplicação, a troca entre conversas sem exibir respostas antigas, a preservação da prévia mais recente e a atualização do estado ao excluir uma conversa.

### Comandos de qualidade

Na pasta `frontend/`, `npm run lint` verifica problemas apontados pelo ESLint e `npm run build` gera a versão de produção. Eles ajudam a verificar o código, mas não substituem os testes funcionais descritos acima.

## Limites da cobertura

Os testes automatizados atuais estão concentrados no chat e nas notificações. Os sete cenários da seção de verificações manuais não formam uma suíte automatizada, e o projeto não registra uma métrica de cobertura. Portanto, os resultados manuais e automatizados devem ser apresentados separadamente.
