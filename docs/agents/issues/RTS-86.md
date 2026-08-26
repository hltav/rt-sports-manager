# RTS-86 — Criar fluxo importar, revisar e confirmar apostas

Status operacional: `blocked-by-RTS-67/82/84/85`

## Objetivo

Entregar fluxo responsivo para registrar aposta manualmente ou a partir de comprovante: enviar -> processar -> revisar/corrigir -> confirmar -> banca atualizada.

## Escopo quando desbloqueada

- Upload responsivo de imagem/PDF.
- Feedback de processamento, erro e expiração.
- Lista de candidatos quando houver múltiplas apostas.
- Revisão de SINGLE/MULTIPLE e suas legs.
- Edição de campos incertos antes de confirmar.
- Confirmação explícita do usuário.
- Integração com bankroll após confirmação.
- Manter cadastro manual como alternativa.

## Fora do escopo

OCR/IA no frontend, decisão automática sobre campos incertos, redesign amplo e alterações administrativas.

## Scout obrigatório

Revalidar `apps/web` após RTS-67, contratos RTS-82/84/85 e endpoints disponíveis. Reusar componentes/tema existentes; não recriar arquitetura paralela.

## Validação mínima

Frontend typecheck/build, testes configurados, fluxos mobile/tablet/desktop, estados loading/error/expired, isolamento admin e `git diff --check`.

## Condição de parada

Parar se algum contrato backend necessário ainda não existir ou se for necessário inventar comportamento de confirmação/payout.
