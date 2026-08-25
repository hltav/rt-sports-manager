# RTS-67 — Mapa de implementação da área do usuário em apps/web

## Contexto do Scout

- Branch inspecionada: `hudsonlimatavares/rts-67-frontend-migrar-area-do-usuario-para-appsweb`.
- Commit inspecionado: `bf2c6e8045ec4c9079fa1d78b50e5359011916bf`.
- Working tree inicial: limpo.
- Fonte legada: não há diretório `rtsm_dashboard` nem outro frontend legado do RT Sports Manager disponível dentro dos caminhos acessíveis do workspace. As referências existentes estão em `README.md`, `docs/ARCHITECTURE.md`, `docs/DEVELOPMENT.md`, `apps/web/README.md` e `docs/plans/RTS-65-separacao-frontend.md`, mas o inventário da RTS-65 permanece incompleto. Este mapa resolve o máximo possível por inspeção do monorepo atual e dos contratos reais da API NestJS.
- Alteração feita pelo Scout: criação deste arquivo.

## Objetivo interpretado

Migrar para `apps/web` a experiência funcional do usuário final: landing page, autenticação, cadastro, recuperação/confirmação de acesso, perfil, dados complementares, avatar, bankroll, eventos/apostas e dashboard de usuário. A implementação deve manter `apps/web_admin` isolado, não antecipar RTS-86 e não alterar contratos, sessão, cookies, CORS, RBAC, Prisma ou migrations.

## Critérios de aceite interpretados

- `apps/web` tem rotas funcionais e independentes para login/cadastro, recuperação de senha, confirmação de email, dashboard, perfil, bankrolls e eventos/apostas.
- A landing page atual continua pública e sem regressão visual intencional.
- Fluxos autenticados usam cookies httpOnly existentes via `credentials: "include"` e `NEXT_PUBLIC_API_URL`, sem localStorage de token.
- Usuários com role `USER` ou `TEST_USER` conseguem operar as telas de usuário; roles administrativas não desbloqueiam UI administrativa em `apps/web`.
- Nenhuma importação de `apps/web_admin`, caminho `/admin`, cliente `lib/api/admin` ou lógica `SUPER_ADMIN`/`ADMIN` entra em `apps/web`.
- `apps/web` consome somente endpoints já existentes da API.
- Mobile, tablet e desktop são validados por lote para header/navegação, formulários, tabelas/listas, cards/grids, dialogs/drawers, ações principais, textos/métricas e overflow horizontal.
- `npm run web:typecheck` e `npm run web:build` passam ao final; `npm run web:dev` e `npm run web:start` são usados para smoke local quando aplicável.

## Estado atual relevante

### apps/web

- Next.js App Router, React 19, MUI 7, TypeScript strict.
- Rotas atuais reais:
  - `/`: landing page em `apps/web/app/page.tsx`.
- Componentes atuais:
  - Landing e marketing: `components/home/*`.
  - Header/footer/dialog de autenticação conceitual: `components/layout/SiteHeader.tsx`, `Footer.tsx`, `AuthDialog.tsx`.
  - Tema local: `components/theme.ts`.
- `AuthDialog` é mock funcional: não chama API, só mostra sucesso local. Deve ser substituído ou removido quando rotas reais de autenticação entrarem.
- `apps/web/app/layout.tsx` não envolve providers. O Implementer deve adicionar provider de tema/autenticação da área do usuário aqui.
- `apps/web/tsconfig.typecheck.json` já inclui `app/**/*.ts(x)` e `components/**/*.ts(x)`.
- Não há lint nem testes configurados em `apps/web/package.json`.

### apps/web_admin

- Admin já foi migrado para aplicação independente e deve ser tratado como referência de padrão, não como dependência de `apps/web`.
- Padrões úteis a replicar localmente em `apps/web`:
  - `lib/api/client.ts`: monta `NEXT_PUBLIC_API_URL`, envia `credentials: "include"`, faz refresh em `401` via `POST /auth/refresh`, parseia JSON/texto e lança `ApiError`.
  - `components/providers/AuthProvider.tsx`: mantém sessão em memória e chama `GET /auth/me`.
  - Shell responsivo com AppBar, Drawer temporário mobile e Drawer permanente desktop.
- Itens proibidos em `apps/web`:
  - `components/auth/RoleGate.tsx` administrativo.
  - `lib/api/admin/*`.
  - Rotas `/users`, `/monitoring`, `/queues` administrativas.
  - `hasAdminAccess`, `canAccessUsers`, `canAccessMonitoring`, `canAccessQueues`, `canChangeUserRole`, `canRunJobs`.

### API NestJS

- Base HTTP sem prefixo global: endpoints começam direto em `/auth`, `/bankrolls`, `/bets`, etc.
- CORS atual permite em desenvolvimento:
  - `http://localhost:3001`, `https://localhost:3001`, `http://localhost:3002`, `https://localhost:3002`.
- CORS atual permite em produção:
  - `https://app.rtsportsmanager.com`, `https://admin.rtsportsmanager.com`, `https://rtsportsmanager.com`, `https://www.rtsportsmanager.com`.
- Cookies atuais:
  - `access_token`, max age 15 minutos.
  - `refresh_token`, max age 7 dias.
  - `httpOnly: true`, `sameSite: "lax"`, `secure` em produção ou `COOKIE_SECURE=true`.
- Não alterar API, CORS ou cookies nesta issue. Se o dev server de `apps/web` usar porta diferente de `3001`, o smoke autenticado pode falhar por CORS e deve ser ajustado operacionalmente usando `next dev -p 3001`, não mudando backend.

## Estado alvo em apps/web

### Rotas públicas

| Rota alvo              | Responsabilidade                              | Classificação | Origem/padrão                                                      |
| ---------------------- | --------------------------------------------- | ------------- | ------------------------------------------------------------------ |
| `/`                    | Landing atual com CTAs para autenticação real | `web`         | Manter `apps/web/app/page.tsx` e `components/home/*`; ajustar CTAs |
| `/login`               | Login do usuário final                        | `web`         | Adaptar padrão admin sem bloqueio admin                            |
| `/register`            | Cadastro do usuário final                     | `web`         | Novo formulário usando `POST /auth/register`                       |
| `/forgot-password`     | Solicitar redefinição                         | `web`         | Novo formulário usando `POST /auth/forgot-password`                |
| `/reset-password`      | Redefinir senha por token                     | `web`         | Novo formulário usando query `token` e `POST /auth/reset-password` |
| `/confirm-email`       | Confirmar email por token                     | `web`         | Nova página usando query `token` e `POST /auth/confirm-email`      |
| `/resend-confirmation` | Reenviar confirmação                          | `web`         | Pode ser página simples ou ação no login/cadastro                  |

### Rotas autenticadas

| Rota alvo                 | Responsabilidade                                                               | Classificação | Contratos principais                                                                                                         |
| ------------------------- | ------------------------------------------------------------------------------ | ------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `/dashboard`              | Visão geral do usuário: resumo da sessão, bankrolls, métricas, últimas apostas | `web`         | `/auth/me`, `/bankrolls`, `/bankrolls/:id/stats`, `/bets/filters`                                                            |
| `/profile`                | Dados de usuário, client-data e avatar                                         | `web`         | `/auth/me`, `/users/:id`, `/client-data/me`, `/client-data`, `/users-avatar`                                                 |
| `/bankrolls`              | Listagem, criação e edição de bancas                                           | `web`         | `/bankrolls`, `/bankrolls/:id`, `/bankrolls/:id/history`                                                                     |
| `/bankrolls/[bankrollId]` | Detalhe de banca, histórico, operações, metas, estatísticas                    | `web`         | `/bankrolls/:id/bank`, `/bankrolls/:id/history`, `/bankrolls/:id/operations`, `/bankrolls/:id/goals`, `/bankrolls/:id/stats` |
| `/events`                 | Listagem de apostas/eventos do usuário                                         | `web`         | `/bets`, `/bets/filters`, `/bankrolls`                                                                                       |
| `/events/new`             | Cadastro manual de aposta                                                      | `web`         | `/bets`, `/bankrolls`, `/matches` ou discovery existente se necessário                                                       |
| `/events/[id]`            | Detalhe/edição/void/delete de aposta                                           | `web`         | `/bets/:id`, `PATCH /bets`, `POST /bets/:id/void`, `DELETE /bets/:id`                                                        |

Não criar rota `/admin`, `/users` administrativa, `/monitoring` ou `/queues` em `apps/web`.

## Inventário origem -> destino

| Origem                                                         | Responsabilidade                             | Classificação                        | Destino em RTS-67                                                                                             | Decisão                                               |
| -------------------------------------------------------------- | -------------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `apps/web/app/page.tsx`                                        | Landing pública                              | `web`                                | Manter como `/`                                                                                               | Preservar                                             |
| `apps/web/components/home/*`                                   | Landing, hero, simulador conceitual, pricing | `web`                                | Manter; apenas trocar CTAs para rotas reais                                                                   | Preservar sem redesign                                |
| `apps/web/components/layout/SiteHeader.tsx`                    | Header público responsivo                    | `web`                                | Ajustar links `Entrar`/`Comecar Agora` para `/login`/`/register`; opcionalmente mostrar sessão se autenticado | Migrar local                                          |
| `apps/web/components/layout/AuthDialog.tsx`                    | Mock de login/cadastro                       | `temporary`                          | Remover ou deixar sem uso depois de rotas reais                                                               | Não manter como autenticação                          |
| `apps/web/components/theme.ts`                                 | Tema visual público                          | `web`                                | Reusar em provider do web                                                                                     | Manter local                                          |
| `apps/web_admin/lib/api/client.ts`                             | Cliente HTTP com cookies e refresh           | `shared` candidato                   | Copiar/adaptar para `apps/web/lib/api/client.ts`                                                              | Não importar de admin; extração para pacote só RTS-68 |
| `apps/web_admin/lib/api/auth.ts`                               | Login/me/logout                              | `shared` candidato                   | Adaptar para `apps/web/lib/api/auth.ts` incluindo register e recovery                                         | Não importar de admin                                 |
| `apps/web_admin/components/providers/AuthProvider.tsx`         | Sessão client-side                           | `shared` candidato                   | Adaptar para `apps/web/components/providers/AuthProvider.tsx`                                                 | Remover gating admin                                  |
| `apps/web_admin/components/providers/ThemeProvider.tsx`        | Provider MUI                                 | `shared` candidato                   | Criar provider próprio em `apps/web` usando tema atual                                                        | Não importar de admin                                 |
| `apps/web_admin/components/shell/AdminShell.tsx`               | Shell com Drawer/AppBar                      | `admin`                              | Usar só como referência de responsividade                                                                     | Não copiar texto/rotas admin                          |
| `apps/web_admin/components/auth/RoleGate.tsx`                  | Bloqueio por role admin                      | `admin`                              | Fora de escopo                                                                                                | Proibido                                              |
| `apps/web_admin/lib/api/admin/*`                               | Clientes admin                               | `admin`                              | Fora de escopo                                                                                                | Proibido                                              |
| `apps/api/src/modules/auth/*`                                  | Contratos auth existentes                    | `web` consumido                      | Criar cliente web                                                                                             | Não alterar backend                                   |
| `apps/api/src/modules/users/*`                                 | Perfil básico do usuário                     | `web` consumido com regra contextual | Criar cliente web restrito ao próprio usuário                                                                 | Não usar listagem/admin                               |
| `apps/api/src/modules/client-data/*`                           | Dados complementares e endereço              | `web` consumido                      | Criar cliente web                                                                                             | Atenção a campos obrigatórios                         |
| `apps/api/src/modules/bankroll/*`                              | Bancas, operações, metas, stats, filtros     | `web` consumido                      | Criar clientes web por domínio                                                                                | Não alterar contratos                                 |
| `apps/api/src/modules/events/*`                                | Apostas/eventos do usuário                   | `web` consumido                      | Criar clientes web por domínio                                                                                | Não implementar RTS-86                                |
| `apps/api/src/shared/results/controller/results.controller.ts` | Sync/admin results                           | `admin`                              | Fora de escopo                                                                                                | Proibido                                              |
| `packages/ui`, `packages/contracts`, `packages/types`          | Placeholders                                 | `needs-decision`                     | Não usar nesta issue salvo decisão futura                                                                     | RTS-68                                                |

## Contratos consumidos

### Autenticação

- `POST /auth/register`
  - Body: `{ firstname, lastname, nickname, email, password }`.
  - Validação: senha entre 6 e 50 caracteres; schema estrito.
  - Observação: registro deve criar usuário comum; não enviar `role`.
- `POST /auth/login`
  - Body: `{ email, password }`.
  - Resposta: `{ accessToken, user: { id, email, role } }` e cookies httpOnly.
  - O frontend não deve persistir `accessToken`; ele é redundante para a sessão por cookie.
- `GET /auth/me`
  - Usa cookie `access_token`.
  - Retorna dados do `signInVerify`; o formato exato pode incluir role e dados do usuário.
- `GET /auth/validate`
  - Usa guard silencioso e roles `SUPER_ADMIN`, `ADMIN`, `SUPPORT`, `TEST_USER`, `USER`.
  - Pode ser usado para validar sessão, mas `GET /auth/me` já é o padrão do admin.
- `POST /auth/logout`
  - Limpa cookies e revoga sessão quando há usuário.
- `POST /auth/refresh`
  - Usa cookie `refresh_token`; cliente deve chamar automaticamente uma vez após `401`.
- `POST /auth/confirm-email`
  - Body: `{ token }`.
- `POST /auth/resend-confirmation`
  - Body: `{ email }`.
- `POST /auth/forgot-password`
  - Body: `{ email }`.
- `POST /auth/reset-password`
  - Body: `{ token, newPassword }`.

### Usuário e perfil

- `GET /users/:id`
  - Roles: `SUPER_ADMIN`, `ADMIN`, `USER`; service aplica regra contextual para USER buscar a si mesmo.
  - Usar somente com `id` da sessão atual.
- `PUT /users/:id`
  - Body estrito parcial: `{ firstname?, lastname?, nickname?, password? }`.
  - Usar somente com `id` da sessão atual.
- Não usar em `apps/web`:
  - `GET /users`, `GET /users/email`, `DELETE /users/:id`; são admin.
- `GET /client-data/me`
  - Busca dados complementares do usuário logado.
- `POST /client-data`
  - Upsert por sessão. Body de criação exige `gender`, `cpf`, `image`, `phone`, `userId`, `address?` no schema, mas o controller ignora o `userId` real e usa `req.user.id`.
  - Risco: como `CreateClientDataSchema` exige `userId` e `image`, o formulário deve enviar valores compatíveis sem alterar backend. Registrar qualquer falha como contrato existente, não contornar no backend.
- `PUT /client-data`
  - Atualização parcial por sessão: `{ gender?, cpf?, image?, phone?, userId?, address? }`.
- Não usar em `apps/web`:
  - `GET /client-data/:id`, `PUT /client-data/:id`; são admin.
- `GET /users-avatar`
  - Retorna `{ url }` ou `404` se ausente.
- `POST /users-avatar`
  - Multipart com um arquivo; limite global 4 MB; valida filtro de avatar.
- `DELETE /users-avatar`
  - Remove avatar do usuário logado.
- Preferir `users-avatar` aos endpoints antigos `client-image/:id/avatar`, pois são baseados na sessão e evitam enviar id.

### Bankroll

- `GET /bankrolls`
  - Lista bancas do usuário logado.
- `POST /bankrolls`
  - Body: `{ name, balance, unidValue, bookmaker?, initialBalance?, totalDeposited?, totalWithdrawn?, totalStaked?, totalReturned? }`.
  - O DTO no código escreve `unidValue`, não `unitValue`.
- `GET /bankrolls/:id/bank`
  - Risco existente: controller recebe `userId` como parâmetro não decorado. Se falhar, documentar como lacuna de backend fora da RTS-67.
- `PUT /bankrolls/:id`, `PATCH /bankrolls/:id`, `DELETE /bankrolls/:id`.
- `GET /bankrolls/:id/history`, `GET /bankrolls/:id/history/last`.
- Rotas aninhadas por `RouterModule`:
  - `/bankrolls/:bankrollId/operations`
  - `/bankrolls/:bankrollId/goals`
  - `/bankrolls/:bankrollId/stats`
  - `/bankrolls/:bankrollId/stats/streaks`
  - `/bankrolls/:bankrollId/stats/period/:period` com `period` em `7d`, `30d`, `90d`, `all`
  - `/bankrolls/:bankrollId/filters/bankrolls`
  - `/bankrolls/:bankrollId/filters/events`
  - `/bankrolls/:bankrollId/filters/history`
  - `/bankrolls/:bankrollId/goals/active`
  - `/bankrolls/:bankrollId/records`
- Operações:
  - `POST /bankrolls/:bankrollId/operations` body `{ type, amount, description?, relatedBankrollId?, date? }`.
  - `GET /bankrolls/:bankrollId/operations?type=...`.
  - `DELETE /bankrolls/:bankrollId/operations/:operationId` retorna `204`.
- Metas:
  - `POST /bankrolls/:bankrollId/goals` body `{ description, targetProfit, currentValue?, period?, deadline?, isActive? }`.
  - `GET /bankrolls/:bankrollId/goals`, `GET /active`, `GET /:goalId`.
  - `PUT /:goalId`, `PUT /:goalId/achieve`, `PUT /:goalId/progress`, `DELETE /:goalId`.

### Eventos/apostas

- `GET /bets`
  - Lista apostas do usuário logado.
- `GET /bets/filters?bankrollId=&result=&sport=`.
- `GET /bets/bankroll/:bankrollId`.
- `GET /bets/:id`.
- `POST /bets`
  - Body principal:
    - `bankrollId`, `externalMatchId`, `sport`, `league`, `eventDescription`, `market`, `marketCategory`, `selection`, `odd`, `stake`, `unitValue`.
    - Opcionais: `apiSportsEventId`, `tsdbEventId`, `eventDate`, times, badges, `marketSub`, `potentialReturn`, `actualReturn`, `bankrollBalance`, `stakeInUnits`, `result`, `profit`, `roi`, `isWin`, `settledAt`, `confidence`, `expectedValue`, `betType`, `isLive`, `tags`, `notes`.
  - Risco: `externalMatchId` é obrigatório no DTO e no Prisma. Cadastro manual puro sem partida existente não cabe no contrato atual. Resolver por UI que selecione/busque uma partida existente via `/matches` ou discovery, ou marcar lacuna se o legado permitia manual sem match. Não alterar API.
- `PATCH /bets`
  - Body parcial com `id` e `userId` exigidos pelo DTO. Risco: controller não injeta `userId`; se frontend tiver que enviar, usar o id da sessão atual e documentar como contrato existente.
- `DELETE /bets/:id`.
- `DELETE /bets/batch/multiple` body `{ betIds: number[] }`.
- `POST /bets/:id/void` body `{ reason? }`.

### Eventos esportivos auxiliares

Esses endpoints são autenticados e não têm `@Roles` específico nos controllers inspecionados; com a correção atual de RBAC, endpoints autenticados sem roles preservam comportamento autenticado. Usar apenas para seleção de partidas/ligas da experiência do usuário, não para operações administrativas:

- `/matches` para listar/buscar partidas internas.
- `/soccer/*`, `/soccer/discovery/*`, `/sportsdb/*` para discovery de ligas/fixtures quando necessário.
- `/leagues/favorites/*` para ligas favoritas do usuário.
- Não usar `/admin/results/*`.

## Arquitetura recomendada em apps/web

Criar estrutura local, sem pacote compartilhado nesta issue:

```text
apps/web/
  app/
    layout.tsx
    page.tsx
    login/page.tsx
    register/page.tsx
    forgot-password/page.tsx
    reset-password/page.tsx
    confirm-email/page.tsx
    dashboard/page.tsx
    profile/page.tsx
    bankrolls/page.tsx
    bankrolls/[bankrollId]/page.tsx
    events/page.tsx
    events/new/page.tsx
    events/[id]/page.tsx
  components/
    providers/
      AppProviders.tsx
      AuthProvider.tsx
      WebThemeProvider.tsx
    shell/
      UserShell.tsx
      AuthenticatedRoute.tsx
    auth/
      LoginForm.tsx
      RegisterForm.tsx
      ForgotPasswordForm.tsx
      ResetPasswordForm.tsx
      ConfirmEmailPanel.tsx
    profile/
    bankrolls/
    events/
    dashboard/
  lib/
    api/
      client.ts
      auth.ts
      users.ts
      clientData.ts
      avatar.ts
      bankrolls.ts
      bets.ts
      matches.ts
      errors.ts
    auth/
      types.ts
    format/
      currency.ts
      date.ts
```

Manter código específico de página dentro de `apps/web`. Não mover para `packages/*` na RTS-67; registrar candidatos para RTS-68 se a duplicação entre web/admin ficar real e estável.

## Responsividade obrigatória por lote

Validar manualmente ou com Playwright/screenshot se disponível nos viewports:

- Mobile: `375x667` e `390x844`.
- Tablet: `768x1024`.
- Desktop: `1366x768` ou maior.

Checklist por tela:

- Header não sobrepõe conteúdo.
- Drawer mobile fecha após navegação.
- Formulários cabem sem overflow horizontal.
- Botões principais visíveis sem depender de hover.
- Tabelas viram lista, cards ou têm container com scroll horizontal explícito e acessível.
- Métricas longas quebram linha ou reduzem densidade sem cortar texto.
- Dialogs não ultrapassam viewport.
- Estados de loading, vazio e erro não deslocam layout de modo incoerente.

## Lotes pequenos para o Implementer

### Lote 1 — Fundação do web autenticado

- Criar `lib/api/client.ts`, `lib/api/errors.ts`, `lib/api/auth.ts`.
- Criar tipos básicos de usuário/role em `lib/auth/types.ts` com roles conhecidas, sem helpers administrativos.
- Criar `AuthProvider`, `WebThemeProvider`, `AppProviders` e envolver `app/layout.tsx`.
- Trocar CTAs da landing para rotas reais e desativar `AuthDialog` mock.
- Criar `/login` com login real, logout em provider e redirecionamento para `/dashboard`.
- Validação: `npm run web:typecheck`, `npm run web:build`, smoke de `/` e `/login`, `rg -n "web_admin|/admin|SUPER_ADMIN|ADMIN|SUPPORT|lib/api/admin" apps/web`.

### Lote 2 — Cadastro e recuperação de acesso

- Criar `/register`, `/forgot-password`, `/reset-password`, `/confirm-email`.
- Consumir endpoints de auth existentes sem enviar role.
- Implementar estados de sucesso/erro e links entre login/cadastro/recuperação.
- Preservar copy e identidade visual atual; sem redesign.
- Validação: typecheck/build e smoke responsivo dos formulários.

### Lote 3 — Shell autenticado e dashboard mínimo real

- Criar `UserShell` com navegação: Dashboard, Perfil, Bankrolls, Eventos, Sair.
- Criar guard client-side para rotas autenticadas, usando `AuthProvider`.
- Criar `/dashboard` com dados reais de sessão, lista de bankrolls, última banca selecionada, resumo de stats quando houver banca e últimas apostas.
- Não mostrar dados mock como métrica real. Estados vazios devem orientar a criar banca/evento.
- Validação: typecheck/build, smoke de redirecionamento não autenticado e layout mobile/tablet/desktop.

### Lote 4 — Perfil e dados complementares

- Criar clientes `users.ts`, `clientData.ts`, `avatar.ts`.
- Criar `/profile` com:
  - dados básicos (`firstname`, `lastname`, `nickname`, senha opcional);
  - dados complementares (`gender`, `cpf`, `phone`, `address`);
  - avatar via multipart em `/users-avatar`.
- Usar somente ids da sessão atual. Não expor busca/listagem/admin.
- Tratar `404` de avatar/client-data como estado vazio.
- Atenção ao contrato de `POST /client-data`: se backend exigir `userId`/`image`, enviar valores compatíveis da sessão/estado atual e documentar no código mínimo apenas se necessário.
- Validação: typecheck/build, upload/removal smoke quando API local estiver disponível.

### Lote 5 — Bankrolls

- Criar clientes `bankrolls.ts`.
- Criar `/bankrolls` para listar/criar/editar/excluir bancas.
- Criar `/bankrolls/[bankrollId]` com detalhe, histórico, operações, metas e stats.
- Usar formulários densos e responsivos; tabelas de histórico devem ter scroll ou layout de lista em mobile.
- Se `GET /bankrolls/:id/bank` falhar por `userId` ausente no controller, usar dados da listagem como fallback somente para exibição e registrar lacuna; não alterar backend.
- Validação: typecheck/build, smoke CRUD com API local se possível.

### Lote 6 — Eventos/apostas

- Criar clientes `bets.ts` e `matches.ts`.
- Criar `/events`, `/events/new`, `/events/[id]`.
- Listar e filtrar por banca, resultado e esporte.
- Cadastro deve respeitar `externalMatchId` obrigatório. Implementar seleção por partida existente; não criar fluxo de importação/revisão/confirmação de apostas da RTS-86.
- Permitir edição, void, exclusão individual e, se simples, exclusão em lote.
- Cálculos client-side como `potentialReturn = stake * odd` podem existir como conveniência visual, mas payload deve respeitar backend.
- Validação: typecheck/build, smoke de lista/filtros/formulário responsivo.

### Lote 7 — Revisão de isolamento e fechamento

- Rodar validações finais.
- Revisar diff inteiro.
- Confirmar ausência de imports admin em `apps/web`.
- Confirmar que `apps/web_admin` não foi alterado salvo se absolutamente necessário e autorizado por escopo; o mapa não prevê alterações nele.
- Registrar falhas preexistentes ou lacunas de contrato no fechamento.

## Comandos reais encontrados

Instalação e API:

```bash
npm ci
npm run api:prisma:generate
npm run api:build
npm run api:typecheck
npm run api:vitest
npm run api:jest
npm run api:lint
npm run api:start:dev
```

Frontend usuário:

```bash
npm run web:dev
npm run web:build
npm run web:start
npm run web:typecheck
```

Frontend admin, somente para validação de isolamento se o Implementer tocar nele por engano ou precisar comparar:

```bash
npm run web-admin:dev
npm run web-admin:build
npm run web-admin:start
npm run web-admin:typecheck
```

Observações:

- Não há `web:lint`, `web:test`, `lint` ou `test` em `apps/web/package.json`.
- `api:lint` executa ESLint com `--fix` dentro do script atual; evitar usá-lo nesta issue a menos que a validação de backend seja explicitamente necessária, porque pode alterar arquivos fora do escopo.
- Para smoke local autenticado, iniciar API com `npm run api:start:dev` e web em origem permitida pelo CORS, preferencialmente `npm run web:dev -- --port 3001` se o script padrão subir em `3000`.

## Riscos e lacunas

- Fonte legada completa não foi encontrada no workspace acessível. O Implementer não deve inventar comportamento visual legado ausente; deve preservar a landing atual e usar contratos reais da API.
- `docs/plans/RTS-65-separacao-frontend.md` ainda contém muitos campos "A preencher"; não é fonte suficiente para copiar telas.
- `AuthDialog` atual é mock e pode dar falsa impressão de autenticação existente.
- `CreateClientDataDTO` exige `userId` e `image`, embora o controller diga que `userId` nunca vem do frontend. Isso é contrato inconsistente existente.
- `GET /bankrolls/:id/bank` tem parâmetro `userId` sem decorator no controller atual.
- `PATCH /bets` usa DTO que exige `userId`; o controller não injeta o usuário no body.
- `POST /bets` exige `externalMatchId`, então cadastro manual de aposta sem partida existente não cabe no backend atual.
- Vários endpoints auxiliares de esporte são autenticados sem `@Roles`; não tratá-los como admin, mas também não usá-los para operações privilegiadas.
- `apps/web_admin/tsconfig.typecheck.json` só inclui `app/**/*.ts(x)`, mas isso não afeta `apps/web`. Não usar esse padrão no web.
- Extração para `packages/*` é tentadora para API client/providers, mas pertence à RTS-68.

## Fora do escopo explícito

- Implementar RTS-86, incluindo fluxo de importar/revisar/confirmar apostas.
- Migrar telas administrativas, usuários administrativos, filas, monitoring, resultados admin ou finanças admin.
- Alterar backend, DTOs, controllers, services, Prisma, migrations, cookies, CORS, RBAC ou sessão.
- Adicionar Go, Python, analytics, IA, pagamentos ou recursos avançados.
- Atualizar Next, React, MUI, Nest, Prisma, Node, npm ou dependências estruturais.
- Criar pacotes compartilhados reais em `packages/*`.
- Redesign da landing ou da identidade visual.

## Condições de parada do Implementer

Parar e pedir decisão humana somente se:

- A fonte legada real aparecer e contradizer rotas/responsabilidades deste mapa de forma funcionalmente relevante.
- Algum fluxo aceito exigir mudança de contrato na API, Prisma, RBAC, cookies, CORS ou sessão.
- A criação de aposta precisar obrigatoriamente aceitar evento sem `externalMatchId`.
- O contrato de `client-data` impedir perfil funcional sem alteração de backend.
- For necessária dependência de produção nova não prevista.
- Surgir necessidade de colocar código administrativo em `apps/web`.

Não parar para decisões resolvíveis por inspeção local, como nome de componente, organização interna em `apps/web`, layout responsivo equivalente ou adaptação do padrão admin para o usuário.
