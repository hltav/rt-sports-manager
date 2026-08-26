# RTS-84 — Criar pipeline efêmero de ingestão de comprovantes

Status operacional: `blocked-by-RTS-82`

## Objetivo

Criar ciclo temporário seguro entre upload autenticado e confirmação da aposta.

## Escopo quando desbloqueada

- Aceitar PNG/JPEG/PDF com validação real de tipo/MIME/tamanho.
- Gerar `processingId` opaco.
- Estados mínimos `PROCESSING`, `READY`, `FAILED`, `EXPIRED`.
- Binário temporário com TTL e cleanup explícito.
- Metadata/resultado temporário com expiração.
- Limites configuráveis, timeout, cancelamento e idempotência.
- Redação de logs para não expor documento/dados indevidos.

## Fora do escopo

Extração OCR/IA, UI de revisão e persistência permanente do comprovante.

## Scout obrigatório

Mapear storage/cache disponível, autenticação, limites HTTP/Fastify, lifecycle de arquivos e contratos da RTS-82.

## Validação mínima

Testes de upload válido/inválido, TTL/expiração/cleanup, concorrência/reprocessamento, build/typecheck/lint API e `git diff --check`.

## Condição de parada

Parar se a solução exigir armazenamento permanente, serviço externo pago, secret ou decisão de infraestrutura remota não aprovada.
