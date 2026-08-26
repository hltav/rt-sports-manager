# RTS-43 — Integrar exclusão de bancas no frontend

Status operacional: `execution-ready-after-RTS-67`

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

## Validação mínima

Frontend typecheck/build, testes existentes/aplicáveis, fluxo de confirmação e erro, `git diff --check`.

## Condição de parada

Parar se o endpoint/backend atual não suportar a semântica esperada ou se houver risco de exclusão de dados financeiros não coberta pela API.
