# RTS-82 — Definir BetCandidate[] e contrato de ingestão

Status operacional: `blocked-by-RTS-81`

## Objetivo

Definir contrato intermediário versionado entre ingestão/processamento e domínio de apostas.

## Escopo quando desbloqueada

- `BetCandidate[]` para SINGLE e MULTIPLE.
- Legs, stake, odds, bookmaker/origem, evento, mercado, seleção e data/hora quando disponíveis.
- Representação explícita de campos ausentes/incertos para revisão humana.
- Versionamento em shared/contracts sem dependência de fornecedor.
- Testes de serialização/compatibilidade.

## Fora do escopo

- OCR/IA, upload, persistência de comprovante, UI e regras financeiras.

## Scout obrigatório

Confirmar modelo final da RTS-81, formatos atuais REST/gRPC e local correto de contratos compartilhados.

## Validação mínima

Typecheck/build dos consumidores afetados, testes do contrato e `git diff --check`.

## Condição de parada

Não inventar campos de domínio nem semântica de confiança/incerteza sem evidência no produto.
