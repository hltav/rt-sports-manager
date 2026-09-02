# Desenvolvimento

## Versoes

O CI usa Node.js 22 e npm. Use uma versao local compativel com Node 22 para
reduzir diferencas entre maquina local e GitHub Actions.

## Instalacao

```bash
npm ci
npm run api:prisma:generate
```

O `package-lock.json` canonico fica na raiz do repositorio.

## API

```bash
npm run api:start:dev
npm exec --workspace apps/api -- tsc --project tsconfig.build.json --noEmit --incremental false
PASSWORD_PEPPER=ci-test-pepper npm run api:vitest
npm run api:build
```

A API usa Prisma e espera configuracao local em `apps/api/.env` quando executada
a partir de `apps/api`. Use `apps/api/.env.example` como referencia sem copiar
valores sensiveis para a documentacao.

## Frontend

```bash
npm run web:dev
npm run web:typecheck
npm run web:build
npm run web-admin:dev
npm run web-admin:typecheck
npm run web-admin:build
```

`apps/web` contem a aplicacao destinada aos usuarios. `apps/web_admin` contem o
painel administrativo independente.

## Frontends com Docker Compose

```bash
docker compose -f infra/compose/frontends.compose.yml up --build web web_admin
```

Por padrao, o Compose publica `apps/web` em `http://localhost:3001` e
`apps/web_admin` em `http://localhost:3002`. A API compartilhada deve ser
informada como valor publico de frontend, sem secrets:

```bash
WEB_NEXT_PUBLIC_API_URL=http://localhost:3000 \
WEB_ADMIN_NEXT_PUBLIC_API_URL=http://localhost:3000 \
docker compose -f infra/compose/frontends.compose.yml up --build web web_admin
```

Nao use valores reais de credenciais em `NEXT_PUBLIC_*`; esses valores entram no
bundle acessivel pelo navegador.

## Variaveis

Documente nomes de variaveis necessarias, mas nunca valores reais. Para testes
locais seguros da API, use:

```bash
PASSWORD_PEPPER=ci-test-pepper npm run api:vitest
```

## Fluxo de Branches

Politica obrigatoria:

```text
feature/fix/chore -> Pull Request -> develop
develop -> validacao integrada
develop -> Pull Request automatico -> revisao humana -> master
master -> release controlada
```

Desenvolvimento comum:

1. Atualizar `develop`.
2. Criar branch a partir de `develop`.
3. Implementar e validar.
4. Fazer push somente da branch de trabalho.
5. Abrir PR para `develop`.
6. Aguardar CI.
7. Fazer merge em `develop`.

Release:

1. Confirmar `develop` estavel.
2. Aguardar o PR automatico com origem `develop` e destino `master`.
3. Executar CI completo.
4. Fazer revisao manual.
5. Fazer merge em `master`.
6. Executar processo de release/deploy separadamente.

O workflow `Open release PR` cria esse PR automaticamente quando `develop`
possui commits ainda ausentes em `master`. Se as branches ja estiverem
alinhadas, ou se ja existir um PR aberto `develop -> master`, o workflow termina
com sucesso sem criar PR duplicado.

Proibido:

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
merge indevido nao podem ser tecnicamente impedidos pelo GitHub. Esses riscos
sao reduzidos por hook local, CI de validacao, auditoria de push, revisao manual
e disciplina operacional. Nao declare `develop` ou `master` como protegidas pelo
GitHub.

O workflow `Release flow guard` falha PRs para `master` que nao tenham origem
exatamente em `hltav/rt-sports-manager:develop`. Ele tambem audita pushes em
`develop` e `master` usando os Pull Requests associados ao commit. Este job
detecta uma violacao apos o push. Ele nao consegue impedir o push sem branch
protection server-side.

A criacao automatica do PR de release complementa essa politica, mas nao
substitui `Release flow guard`, CI, branch protection nem code review. O merge
para `master` permanece manual/controlado, e a automacao nao fecha nem altera
issues do Linear.

O hook `.husky/pre-push` bloqueia push local direto para
`refs/heads/develop` e `refs/heads/master`, inclusive quando o ref local tem
outro nome e o destino remoto e `HEAD:master` ou `HEAD:develop`. O hook nao
bloqueia fetch, pull nem push de tags. Ele pode ser ignorado com `--no-verify` e
nao substitui branch protection server-side.

## Problemas Conhecidos

- O script `api:lint` executa ESLint com `--fix`; nao use esse script para uma
  validacao somente leitura.
- Smoke test da API pode exigir banco, Redis e filas; nao inicie a API em
  ambientes sem esses servicos se isso puder causar efeitos colaterais.
- O workflow `Deploy to VPS` permanece manual e nao deve ser usado durante a
  RTS-60.
- A politica de fluxo de branches e reforcada por CI, hooks locais, auditoria e
  documentacao, sem enforcement server-side do GitHub.
- Vulnerabilidades apontadas por `npm audit`/Dependabot existem e devem ser
  tratadas em trabalho separado.
