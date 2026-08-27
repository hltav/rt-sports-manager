# RTS-17 — Implementation Map

## Objetivo e critérios interpretados

Separar, na tela de eventos do usuário (`apps/web/app/events/page.tsx`), as
apostas com resultado pendente das apostas que já possuem resultado final. A
separação deve preservar os contratos existentes da API, não criar estados
novos, não alterar backend e manter as ações atuais de detalhes, void e exclusão.

Critérios:

- pendentes e finalizados aparecem em grupos visualmente claros;
- resposta vazia continua exibindo estado vazio;
- valores desconhecidos de `result` não quebram renderização nem somem da lista;
- links para detalhes e ações existentes continuam renderizados por item;
- testes focados cobrem a regra de classificação.

## Estado atual relevante

- Rota atual: `apps/web/app/events/page.tsx`.
- Componente principal: `apps/web/components/events/EventsPage.tsx`.
- Cliente atual: `apps/web/lib/api/bets.ts`.
- A listagem usa `listBetsWithFilters()` e consome `GET /bets/filters`.
- O filtro atual permite `bankrollId`, `result` e `sport`.
- Todos os itens retornados são renderizados em uma única lista.
- O detalhe continua em `apps/web/components/events/EventDetailPage.tsx` via
  `/events/${bet.id}` e `getBet(id)`.

## Contratos e domínio reais

- API: `apps/api/src/modules/events/events.controller.ts`.
- DTOs: `apps/api/src/modules/events/dto/get-event.dto.ts` e
  `apps/api/src/modules/events/dto/create-event.dto.ts`.
- Prisma enum real em `apps/api/prisma/schema.prisma`:
  `pending`, `win`, `lose`, `draw`, `cashout`, `returned`, `void`,
  `half_win`, `half_lose`.
- Campo real para separar: `Bets.result`.
- `Result.pending` é o único estado pendente no contrato atual. Os demais valores
  do enum `Result` indicam aposta finalizada/liquidada.

## Estado alvo

- Manter os filtros existentes no topo.
- Renderizar duas seções empilhadas, alinhadas à estrutura visual atual:
  `Pendentes` e `Finalizados`.
- Evitar abas porque a tela já tem filtros de formulário e a mudança pedida é uma
  separação da lista atual, não uma navegação alternativa.
- Se a resposta geral estiver vazia, preservar o estado vazio atual.
- Se apenas uma seção estiver vazia, renderizar um estado vazio compacto para
  aquela seção.
- Valores ausentes ou desconhecidos de `result` devem ficar em `Pendentes` por
  fallback conservador: continuam visíveis e não são apresentados como
  finalizados sem contrato.

## Inventário de arquivos

- `docs/agents/issues/RTS-17.md` — briefing operacional da issue (`temporary`).
- `docs/plans/RTS-17-implementation-map.md` — mapa de implementação
  (`temporary`).
- `apps/web/components/events/EventsPage.tsx` — tela/listagem de eventos do
  usuário (`web`).
- `apps/web/components/events/eventGrouping.ts` — helper puro para classificação
  e labels (`web`).
- `apps/web/components/events/eventGrouping.test.ts` — testes focados (`web`).

## Origem -> destino

Não há migração de arquivo legado nesta issue. A mudança ocorre sobre a tela já
existente em `apps/web`.

## Dependências

Nenhuma dependência nova prevista. Teste focado pode usar o `vitest` já presente
no lockfile/workspace pela API, executado via `npx vitest run`.

## Riscos e lacunas

- `apps/web` não possui script `test` próprio; a validação focada deve usar o
  binário já instalado sem alterar scripts.
- `apps/web` não possui script `lint`; registrar como não configurado.
- O backend tipa `result` como enum, mas o cliente web aceita `string` para ser
  tolerante a payloads. O fallback para valores desconhecidos deve priorizar
  visibilidade.

## Lotes pequenos

1. Criar helper de classificação com enum local dos resultados conhecidos e
   testes focados.
2. Atualizar `EventsPage.tsx` para renderizar seções `Pendentes` e
   `Finalizados`, reaproveitando o card atual de evento.
3. Executar validações reais: teste focado, typecheck web, build web,
   lint se existir, `git diff --check`.
4. Revisar diff e classificar falhas, se houver.

## Comandos reais de validação encontrados

- Focado: `npx vitest run apps/web/components/events/eventGrouping.test.ts`
- Typecheck: `npm run web:typecheck`
- Build: `npm run web:build`
- Lint: não configurado para `apps/web` nem na raiz para web.
- Diff whitespace: `git diff --check`

## Fora de escopo

- Settlement e regras financeiras.
- Prisma schema e migrations.
- Novos endpoints ou mudança de contrato da API.
- RBAC, autenticação, cookies, CORS ou sessões.
- Redesign geral.
- `apps/web_admin`, `apps/api`, Go, Python, pagamentos, IA, deploy, push, merge
  ou commit.

## Condições de parada do Implementer

- Parar como `BLOCKED` se `Bets.result` deixar de estar disponível ou não for
  suficiente para distinguir pendente/finalizado.
- Parar e pedir autorização se a solução exigir mudar backend, Prisma, regras de
  negócio, dependência de produção ou escopo administrativo.
- Caso contrário, concluir como `READY_FOR_HUMAN_REVIEW`.
