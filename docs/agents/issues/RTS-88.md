# RTS-88 — Hardenizar fluxo de ingestão, bankroll e encerramento

Status operacional: `blocked-by-MVP-chain`

## Objetivo

Fechar o fluxo MVP com regressão, integração/E2E, segurança e privacidade antes de release.

## Escopo quando desbloqueada

- E2E upload -> candidatos -> revisão -> Bet -> bankroll.
- E2E SINGLE/MULTIPLE -> acompanhamento -> encerramento -> payout.
- Arquivos inválidos/malformados e limites de upload.
- Timeout, cancelamento, expiração e cleanup.
- Concorrência, reprocessamento e idempotência.
- Redação de logs/traces.
- Regressão do cadastro manual.
- Evidências de validação e riscos residuais.

## Fora do escopo

Criar features novas para fazer testes passarem ou alterar requisitos do MVP sem decisão humana.

## Scout obrigatório

Montar matriz de fluxo x componente x teste usando as entregas reais de RTS-81..87 e identificar lacunas de cobertura antes de implementar testes.

## Validação mínima

Suites unitárias/integradas/E2E aplicáveis, builds, typechecks, segurança básica de upload/logs e `git diff --check`.

## Condição de parada

Qualquer falha que exija mudança funcional relevante deve ser reportada e encaminhada à issue responsável, não corrigida silenciosamente dentro da RTS-88.
