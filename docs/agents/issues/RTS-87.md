# RTS-87 — Encerrar automaticamente apostas simples e múltiplas

Status operacional: `blocked-by-RTS-81/83`

## Objetivo

Integrar SINGLE/MULTIPLE ao acompanhamento de resultados e encerrar tickets automaticamente com atualização idempotente da banca.

## Escopo quando desbloqueada

- Mapear tickets/legs aos eventos e mercados suportados pelo MVP.
- Atualizar estados das legs conforme resultados processados.
- Resolver SINGLE pela seleção.
- Resolver MULTIPLE pela composição das legs.
- Tratar OPEN/WON/LOST/VOID conforme regras aprovadas.
- Aplicar payout/ajuste financeiro uma única vez.
- Garantir reprocessamento idempotente.

## Fora do escopo

Novos mercados não definidos, recomendações/analytics, ingestão de comprovantes e UI.

## Scout obrigatório

Mapear mecanismo atual de resultados, regras HT/FT/mercados suportados, domínio RTS-81 e invariantes financeiras RTS-83.

## Validação mínima

Testes de SINGLE/MULTIPLE, combinações de legs, VOID, reprocessamento, idempotência financeira, build/typecheck/lint API e `git diff --check`.

## Condição de parada

Parar quando um mercado não tiver regra inequívoca de resolução ou quando dados externos forem insuficientes para determinar resultado.
