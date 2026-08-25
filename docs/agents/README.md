# Fluxo de agentes autônomos

Este diretório define o harness reutilizável de agentes do RT Sports Manager.
As regras do `AGENTS.md` da raiz e dos `AGENTS.md` locais continuam sendo a
autoridade principal.

## Modelo inicial

O piloto usa dois agentes sequenciais e independentes:

1. **Scout** — inspeciona a issue e o código, não implementa funcionalidade e
   produz `docs/plans/<ISSUE>-implementation-map.md`.
2. **Implementer** — lê o mapa, implementa somente o escopo aprovado, executa
   validações e deixa o trabalho pronto para revisão humana.

A execução sequencial é intencional: reduz investigação duplicada e permite
medir o custo real antes de adotar paralelismo ou outros modelos.

## Autoridade

Executar o runner de uma issue constitui autorização explícita para os agentes
realizarem as ações operacionais já permitidas pelo `AGENTS.md` dentro do escopo
da issue. Isso não autoriza ampliar escopo, alterar produção, secrets, banco,
infraestrutura não relacionada, `develop` ou `master`.

O runner não faz `push`, `merge`, deploy nem abre PR. Commit continua sujeito às
regras do `AGENTS.md` e ao prompt da issue.

## Estrutura

- `scout.md`: contrato do agente de análise.
- `implementer.md`: contrato do agente de implementação.
- `issues/<ISSUE>.md`: briefing local e versionado da issue.
- `run-<issue>.sh`: runner do piloto.

## Fluxo

```text
Linear issue
   -> Scout
   -> docs/plans/<ISSUE>-implementation-map.md
   -> Implementer
   -> build/typecheck/tests
   -> revisão humana do diff
   -> commit/push/PR conforme política Git
```

## Métricas do piloto

Ao final, registrar quando disponível:

- duração de Scout e Implementer;
- consumo informado pelo Codex;
- quantidade de intervenções humanas;
- arquivos analisados/alterados;
- validações executadas;
- retrabalho causado por análise duplicada ou plano incorreto.

A métrica principal do piloto é reduzir intervenção humana sem sacrificar
qualidade e escopo.