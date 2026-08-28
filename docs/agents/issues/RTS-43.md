# RTS-43 — Integrar exclusão de bancas no frontend

Status operacional: `ready-for-human-review`

## Objetivo

Permitir exclusão de bankroll pelo frontend com confirmação, feedback e atualização coerente da interface.

## Escopo autorizado

- Usar cliente/API de bankroll já consolidado em `apps/web`.
- Adicionar ação de exclusão no fluxo correto.
- Confirmação explícita antes da operação.
- Estados loading/sucesso/erro.
- Atualizar listagem/navegação após exclusão.
- Preservar responsividade e acessibilidade.

## Fora do escopo

Alterar regras de exclusão no backend, cascades, Prisma ou política financeira.

## Scout obrigatório

Revalidar se RTS-67 já implementou parte ou todo o escopo; se já estiver funcional, produzir evidência e recomendar fechamento/ajuste da issue em vez de duplicar código.

## Scout RTS-43

- `apps/web/components/bankrolls/BankrollsPage.tsx` e
  `apps/web/app/bankrolls/page.tsx` concentram a listagem e o card de banca.
- `apps/web/lib/api/bankrolls.ts` já possui `deleteBankroll(id)` com
  `DELETE /bankrolls/:id`.
- `apps/api/src/modules/bankroll/core/controllers/bankrollCore.controller.ts`
  já expõe `DELETE /bankrolls/:id`; a RTS-43 não autoriza alteração de
  backend.
- A tela atual já possui uma exclusão básica com `window.confirm`, loading
  global compartilhado com criação e reload da lista após sucesso.
- Padrões existentes a preservar: MUI, `Alert` para feedback,
  `getApiErrorMessage`, `LoadingBlock`/`ErrorBlock`/`EmptyBlock`, dialogs MUI
  já usados para informações e edição.
- Lacuna preexistente registrada: o endpoint DELETE atual não recebe `userId`
  no controller/service. A UI deve limitar a ação às bancas vindas da listagem
  do usuário, sem tentar compensar autorização no frontend e sem alterar API.

## Validação mínima

Frontend typecheck/build, testes existentes/aplicáveis, fluxo de confirmação e erro, `git diff --check`.

## Condição de parada

Parar se o endpoint/backend atual não suportar a semântica esperada ou se houver risco de exclusão de dados financeiros não coberta pela API.
