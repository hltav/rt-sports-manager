# RTS-83 — Integrar SINGLE/MULTIPLE ao bankroll

Status operacional: `blocked-by-RTS-81`

## Objetivo

Garantir movimentação financeira correta e idempotente para tickets simples e múltiplos.

## Escopo quando desbloqueada

- Debitar/registrar stake conforme regra atual.
- Tratar MULTIPLE como um único ticket financeiro.
- Creditar payout/ajuste uma única vez no encerramento.
- Preservar trilha de auditoria e idempotência.
- Cobrir VOID/cancelamento compatível com o domínio.
- Adicionar testes para repetição/reprocessamento.

## Fora do escopo

OCR, pipeline de upload, UI de importação e definição de resultados esportivos.

## Scout obrigatório

Mapear transações atuais de bankroll, operações, invariantes monetários, Decimal e pontos de idempotência antes de alteração.

## Validação mínima

Jest dos serviços financeiros, build/typecheck/lint API e `git diff --check`.

## Condição de parada

Parar diante de regra financeira ambígua ou necessidade de alterar histórico existente de maneira destrutiva.
