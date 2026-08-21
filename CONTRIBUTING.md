# Contribuindo

Este projeto usa um fluxo simples: branches de feature saem de `develop`, abrem
PR de volta para `develop` e chegam em `master` apenas por promocao/release. Nao
trabalhe diretamente em `master`.

## Branches

Use branches vinculadas ao Linear sempre que houver issue:

```text
seu-usuario/rts-60-descricao-curta
```

O identificador Linear pode aparecer no nome da branch, no corpo do commit ou no
PR. Evite repetir a mesma referencia de forma artificial em todos os lugares.

## Conventional Commits

Use mensagens no formato:

```text
type(scope): resumo imperativo

Corpo opcional.

Refs: RTS-60
```

Tipos permitidos: `feat`, `fix`, `docs`, `refactor`, `perf`, `test`, `build`,
`ci`, `chore` e `revert`. O escopo pode ser omitido quando nao acrescentar
informacao. Linhas de corpo e rodape devem ter no maximo 100 caracteres.

## Pull Requests

Abra PRs pequenos e objetivos para `develop`, preenchendo o template do
repositorio. Inclua objetivo, resumo, modulos afetados, como testar, resultados
das validacoes, riscos e impacto em configuracao, seguranca, LGPD e
documentacao.

Nao use `Closes RTS-60` no PR. O Linear deve concluir issues pelo fluxo de merge
configurado.

## Validacoes

Antes de pedir revisao, rode as validacoes aplicaveis:

```bash
npm ci
npm run api:prisma:generate
npm exec --workspace apps/api -- tsc --project tsconfig.build.json --noEmit --incremental false
PASSWORD_PEPPER=ci-test-pepper npm run api:vitest
npm run api:build
npm run web:typecheck
npm run web:build
```

O script `api:lint` atual usa `--fix`; nao rode esse script quando a intencao
for apenas validar sem alterar arquivos. Para arquivos staged da API, o
`lint-staged` usa ESLint diretamente sem `--fix`.

## Revisao e Merge

PRs devem passar pelo CI e por revisao antes de merge. Nao faca merge de mudancas
que misturem escopos sem necessidade. Se uma decisao arquitetural nova aparecer,
registre ou atualize um ADR antes do merge.

## Segredos

Nunca versione `.env`, certificados, chaves privadas, tokens, caches,
`node_modules`, `.next`, `dist`, coverage ou `*.tsbuildinfo`. Documente nomes de
variaveis obrigatorias sem revelar valores.

## Documentacao e ADRs

Atualize documentacao quando mudar comandos, estrutura, fluxos de trabalho,
variaveis obrigatorias, CI, seguranca ou comportamento operacional. Crie um ADR
quando houver decisao arquitetural aprovada com impacto duradouro, trade-offs ou
fronteiras entre sistemas.
