# RTS-80 — Ingestão inteligente e gestão de apostas simples e múltiplas

Status operacional: `orchestration-only`

## Papel desta issue

RTS-80 é a epic operacional do MVP. Não deve ser implementada como uma única task por um agente. A execução ocorre pelas filhas RTS-81 a RTS-88.

## Ordem recomendada

1. RTS-81 — domínio SINGLE/MULTIPLE/BetLeg.
2. RTS-82 — contrato `BetCandidate[]`.
3. RTS-83 — integração financeira com bankroll.
4. RTS-84 — pipeline efêmero de ingestão.
5. RTS-85 — extração de imagens/PDFs.
6. RTS-86 — experiência frontend de importar/revisar/confirmar.
7. RTS-87 — encerramento automático.
8. RTS-88 — hardening QA/E2E.

## Regras

- Agentes devem executar uma filha por branch/PR.
- Não antecipar trabalho de filha bloqueada.
- Manter cadastro manual funcionando durante a evolução.
- Não acoplar domínio a fornecedor de OCR/IA.
- Documento original de comprovante não deve virar persistência permanente no MVP.
- Movimentação financeira precisa ser idempotente.

## Conclusão da epic

Somente considerar a RTS-80 concluída quando RTS-81..88 estiverem concluídas ou explicitamente retiradas do MVP por decisão humana.
