# Contribuindo

Este projeto usa um fluxo simples: branches de feature saem de `develop`, abrem
PR de volta para `develop` e chegam em `master` apenas por promocao/release. Nao
trabalhe diretamente em `master`.

Fluxo obrigatorio:

```text
feature/fix/chore -> Pull Request -> develop
develop -> validacao integrada
develop -> Pull Request automatico -> revisao humana -> master
master -> release controlada
```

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

Nenhuma branch diferente de `develop` deve originar um PR para `master`.
Branches `feature/*`, `fix/*`, `chore/*`, `hotfix/*`, `release/*`, `dev`,
`development`, `feature/develop` ou `develop` vindo de fork nao sao origem
valida para `master`.

Nao use `Closes RTS-60` no PR. O Linear deve concluir issues pelo fluxo de merge
configurado.

## Desenvolvimento Comum

1. Atualizar `develop`.
2. Criar branch a partir de `develop`.
3. Implementar e validar.
4. Fazer push somente da branch de trabalho.
5. Abrir PR para `develop`.
6. Aguardar CI.
7. Fazer merge em `develop`.

## Release

1. Confirmar `develop` estavel.
2. Aguardar o PR automatico com origem `develop` e destino `master`.
3. Executar CI completo.
4. Fazer revisao manual.
5. Fazer merge em `master`.
6. Executar processo de release/deploy separadamente.

O workflow `Open release PR` cria esse PR automaticamente quando `develop`
recebe commits que ainda nao estao em `master`. Se `develop` e `master` ja
estiverem alinhadas, ou se ja existir um PR aberto `develop -> master`, o
workflow termina com sucesso sem criar outro PR.

## Proibicoes

Nao faca:

```text
feature -> master
fix -> master
chore -> master
hotfix -> master
push direto -> develop
push direto -> master
force push -> develop
force push -> master
exclusao de develop
exclusao de master
```

No plano atual do GitHub para este repositorio privado, exclusao, force push e
merge indevido nao podem ser tecnicamente impedidos pelo GitHub. O projeto usa
defesa em profundidade com hook local, CI de validacao, auditoria de push,
revisao manual e disciplina operacional. Nao existe branch protection
server-side ativa.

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

O workflow `Release flow guard` valida PRs destinados a `master` e aceita somente
`hltav/rt-sports-manager:develop -> master`. O mesmo workflow audita pushes em
`develop` e `master` procurando o Pull Request associado ao commit. Este job
detecta uma violacao apos o push. Ele nao consegue impedir o push sem branch
protection server-side.

A criacao automatica do PR de release nao substitui o `Release flow guard`, CI,
branch protection nem code review. O merge para `master` continua manual e
controlado, e a automacao nao fecha nem altera issues do Linear.

O hook local `.husky/pre-push` bloqueia tentativas de atualizar
`refs/heads/develop` e `refs/heads/master` diretamente. Ele examina o ref remoto
de destino, entao tambem bloqueia comandos como `git push origin HEAD:master`.
Esse hook e uma protecao local e pode ser ignorado com `--no-verify`; portanto,
nao substitui branch protection server-side.

## Segredos

Nunca versione `.env`, certificados, chaves privadas, tokens, caches,
`node_modules`, `.next`, `dist`, coverage ou `*.tsbuildinfo`. Documente nomes de
variaveis obrigatorias sem revelar valores.

## Documentacao e ADRs

Atualize documentacao quando mudar comandos, estrutura, fluxos de trabalho,
variaveis obrigatorias, CI, seguranca ou comportamento operacional. Crie um ADR
quando houver decisao arquitetural aprovada com impacto duradouro, trade-offs ou
fronteiras entre sistemas.
