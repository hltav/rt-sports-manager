# RTS-81 — Modelar apostas SINGLE, MULTIPLE e BetLeg

Status operacional: `execution-ready`

## Objetivo

Modelar o domínio mínimo de apostas simples e múltiplas, preservando compatibilidade com o cadastro manual e evitando duplicidade financeira.

## Escopo autorizado

- Introduzir tipo de aposta `SINGLE` e `MULTIPLE`.
- Modelar `BetLeg` e relações necessárias.
- Definir estados mínimos compatíveis (`OPEN`, `WON`, `LOST`, `VOID`).
- Garantir stake/payout no ticket, não por leg.
- Criar migração segura e estratégia de compatibilidade para registros existentes.
- Atualizar DTOs/services/tests estritamente necessários ao domínio.

## Fora do escopo

- Ingestão de comprovantes.
- OCR/IA.
- UI de importação.
- Encerramento automático completo.
- Integração financeira além do necessário para preservar comportamento atual.

## Scout obrigatório

Mapear schema Prisma atual, modelo de bet/event, regras financeiras existentes, enums, DTOs e testes. O mapa deve incluir estratégia de migração e invariantes.

## Validação mínima

- Prisma validate/generate;
- migration review sem perda de dados;
- Jest dos módulos afetados;
- build/typecheck/lint da API;
- `git diff --check`.

## Condição de parada

Parar se houver ambiguidade sobre migração de dados existentes, regras de payout ou estados incompatíveis com o domínio atual.
