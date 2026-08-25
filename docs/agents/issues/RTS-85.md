# RTS-85 — Extrair apostas de imagens e PDFs

Status operacional: `blocked-by-RTS-82/84`

## Objetivo

Converter documentos suportados em `BetCandidate[]` sem acoplar domínio ao fornecedor de extração.

## Escopo quando desbloqueada

- PNG/JPEG e PDF.
- Uma ou várias apostas por documento.
- Identificação de SINGLE/MULTIPLE quando houver evidência.
- Extração de tickets/legs.
- Normalização para `BetCandidate[]`.
- Campos incertos/ausentes permanecem explícitos para revisão.
- Adapter de extração isolado e substituível.
- Timeout, cancelamento e erros normalizados.

## Fora do escopo

Persistência permanente do documento, confirmação automática sem usuário, recomendação de apostas ou regra financeira.

## Scout obrigatório

Confirmar contrato RTS-82, pipeline RTS-84, capacidades atuais de `processing-go` e estratégia de provider antes de implementar.

## Validação mínima

Fixtures sanitizadas, testes de documentos simples/múltiplos/malformados, output contratual, build/testes do serviço e `git diff --check`.

## Condição de parada

Parar antes de contratar/ativar serviço externo, inserir secret ou escolher fornecedor pago sem autorização.
