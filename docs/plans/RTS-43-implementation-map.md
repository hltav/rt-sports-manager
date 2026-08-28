# RTS-43 — Implementation Map

## Objetivo e aceite interpretados

Permitir que o usuário exclua uma banca em `apps/web` usando a API de bankroll
existente, com confirmação explícita, loading local da operação, feedback de
sucesso/erro, proteção contra dupla submissão e atualização imediata da lista
após sucesso.

Aceite:

- a ação de exclusão aparece no card/fluxo de banca existente;
- a exclusão exige confirmação antes da chamada HTTP;
- `deleteBankroll(id)` existente chama `DELETE /bankrolls/:id`;
- apenas a banca em exclusão fica bloqueada durante a operação;
- sucesso remove a banca do estado local sem reload completo;
- erro mantém a banca na lista e exibe mensagem compreensível;
- cliques duplicados não disparam múltiplas submissões;
- testes focados cobrem a atualização local após sucesso;
- validações reais configuradas para `apps/web` passam ou têm falha
  classificada.

## Estado atual relevante

- `apps/web/app/bankrolls/page.tsx` renderiza `BankrollsPage` dentro de
  `UserShell`.
- `apps/web/components/bankrolls/BankrollsPage.tsx` lista bancas, cria banca,
  abre informações em dialog e edita metadados em dialog.
- A tela já tem um botão "Excluir banca", mas usa `window.confirm`, reutiliza
  `isSubmitting` global da criação e faz `await load()` após sucesso.
- O feedback atual usa `Alert` para `message` e `error`.
- Erros da API são normalizados com `getApiErrorMessage`.
- O estado de carregamento inicial usa `LoadingBlock`; estado vazio usa
  `EmptyBlock`.
- `apps/web/lib/api/client.ts` centraliza `fetch` com
  `credentials: 'include'`, JSON automático, refresh em 401 e `ApiError`.
- `apps/web/lib/api/bankrolls.ts` já possui `deleteBankroll(id)`.

## Contrato real da API

Fonte inspecionada:

- `apps/web/lib/api/bankrolls.ts`
- `apps/web/lib/api/client.ts`
- `apps/api/src/modules/bankroll/core/controllers/bankrollCore.controller.ts`
- `apps/api/src/modules/bankroll/core/services/delete-bankroll.service.ts`
- `apps/api/src/modules/bankroll/bankroll.service.ts`

Contrato disponível:

- `GET /bankrolls`: lista bancas do usuário autenticado.
- `DELETE /bankrolls/:id`: exclui banca por id e retorna a banca removida.

Lacuna preexistente:

- O controller/service de DELETE atual não recebe `userId` nem valida ownership
  no serviço. A RTS-43 não autoriza backend; a UI deve oferecer a ação apenas
  para os ids retornados pela listagem do usuário e registrar a lacuna.

## Estado alvo

- `BankrollsPage` mantém o card visual atual.
- O clique em excluir abre um dialog MUI com nome da banca e texto claro de
  confirmação.
- Confirmar exclusão chama `deleteBankroll(selected.id)`.
- Enquanto a exclusão está em andamento:
  - o botão da banca selecionada fica desabilitado;
  - o dialog não fecha por backdrop/escape;
  - o botão de confirmação mostra texto de progresso;
  - nova submissão é ignorada.
- Em sucesso:
  - remover a banca do array local;
  - limpar dialog/estado de exclusão;
  - exibir `Banca excluida.`;
  - fechar dialogs de informação/edição se apontarem para a banca removida.
- Em erro:
  - manter a banca na lista;
  - manter o dialog aberto para nova tentativa/cancelamento;
  - exibir erro no dialog e no padrão global quando adequado.

## Inventário e classificação

| Item | Responsabilidade | Classificação | Ação |
| --- | --- | --- | --- |
| `docs/agents/issues/RTS-43.md` | Briefing versionado da issue | `temporary` | Atualizar com Scout |
| `docs/plans/RTS-43-implementation-map.md` | Mapa de implementação | `temporary` | Criar |
| `apps/web/components/bankrolls/BankrollsPage.tsx` | Listagem e fluxo de banca do usuário | `web` | Modificar |
| `apps/web/components/bankrolls/bankrollDeletion.ts` | Helper puro de estado da exclusão | `web` | Criar |
| `apps/web/components/bankrolls/bankrollDeletion.test.ts` | Testes focados do helper | `web` | Criar |
| `apps/web/lib/api/bankrolls.ts` | Cliente API de bankroll | `web` | Reutilizar sem alterar |
| `apps/web/lib/api/client.ts` | Cliente HTTP autenticado | `web` | Reutilizar sem alterar |

Nenhum item é `admin` ou `shared`. Não há origem legada a copiar.

## Dependências consumidas

- MUI já instalado em `apps/web`.
- React/Next já instalados em `apps/web`.
- Vitest já presente no workspace para testes focados existentes.
- Sem nova dependência de produção ou desenvolvimento.

## Riscos e lacunas

- Lacuna de ownership no DELETE é preexistente e backend está fora do escopo.
- Sem harness React/DOM em `apps/web`; testes focados devem ser puros e não
  adicionar dependências.
- `apps/web` não tem script próprio de lint nem test; validação focada deve usar
  comando real disponível via dependência já instalada.

## Lotes pequenos

1. Atualizar documentação da issue e criar este mapa.
2. Criar helper puro para remover a banca excluída da lista local.
3. Trocar `window.confirm` por dialog MUI em `BankrollsPage`.
4. Adicionar loading por banca, erro local e proteção contra dupla submissão.
5. Remover banca localmente e limpar dialogs relacionados após sucesso.
6. Adicionar testes focados do helper.
7. Rodar validações reais e revisar diff.

## Comandos reais de validação

Configurados:

- `npm run web:typecheck`
- `npm run web:build`
- `git diff --check`

Aplicável por dependência já instalada:

- `npx vitest run apps/web/components/bankrolls/bankrollDeletion.test.ts`

Ausentes:

- `web:lint`
- `web:test`

## Fora do escopo explícito

- Prisma.
- Migrations.
- Mudança de regras financeiras.
- Redesign geral.
- Backend novo ou alteração de backend.
- Alteração de autenticação, sessão, cookies, CORS ou RBAC.
- Deploy.
- Push.
- Merge.

## Condições de parada do Implementer

Parar e reportar `BLOCKED` apenas se:

- `DELETE /bankrolls/:id` deixar de existir no cliente/API atual;
- a exclusão segura exigir mudança obrigatória de backend ou regra financeira
  para cumprir a feature;
- a solução exigir migration, Prisma, RBAC ou alteração arquitetural fora de
  `apps/web`.
