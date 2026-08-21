# RTS-60 — Fundação do monorepo e governança

## Identificação

- Issue Linear: RTS-60 — [INFRA] Consolidar monorepo e ambiente Docker do RT Sports Manager
- Pull Request: <https://github.com/hltav/rt-sports-manager/pull/1>
- Branch: `hudsonlimatavares/rts-60-infra-consolidar-monorepo-e-ambiente-docker-do-rt-sports`
- Base: `develop`
- Status da entrega: implementada e validada na PR #1; aguardando auditoria final e merge manual

## Objetivo

Consolidar a fundação do monorepo do RT Sports Manager preservando o backend NestJS
existente, adicionando o workspace da landing page atual, comandos de validação,
CI, documentação permanente e uma camada mínima de governança para commits,
Pull Requests e fluxo `develop -> master`.

## Estado anterior

Antes da RTS-60, o repositório estava centrado no backend NestJS e não possuía a
fundação documentada de monorepo com workspaces npm, documentação de arquitetura,
template de PR, Commitlint, Husky, lint-staged ou guard específico para impedir
PRs de release fora do fluxo `develop -> master`.

O workflow antigo `Deploy to VPS` já existia e foi mantido manual. Nenhum deploy
foi executado durante esta entrega.

## Alterações implementadas

### Estrutura do monorepo

Implementado:

- organização com `apps/api` para a API NestJS existente;
- inclusão de `apps/web` como workspace da landing page atual;
- criação ou documentação de placeholders para `services/`, `packages/` e `infra/`;
- `package-lock.json` canônico na raiz;
- scripts de API e web expostos a partir do `package.json` raiz.

Fora do escopo nesta issue:

- implementar serviços Go ou Python;
- migrar o painel administrativo completo;
- criar Dockerfiles, Compose de produção, reverse proxy ou deploy automatizado.

### API

Implementado:

- manutenção do backend NestJS em `apps/api`;
- preservação do comportamento existente da API;
- ajuste de configuração TypeScript para a fundação do monorepo;
- validação por Prisma generate, typecheck com `tsconfig.build.json`, Vitest e build.

Não foi implementado:

- alteração de regras de negócio;
- alteração de controllers, services, DTOs ou Prisma schema por esta etapa;
- novas migrations.

### Frontend atual

Implementado:

- workspace `apps/web` com a landing page pública atual em Next.js;
- scripts `web:dev`, `web:typecheck`, `web:build` e `web:start`;
- typecheck e build do frontend no CI.

Fora do escopo:

- migração completa da área do usuário;
- migração do frontend administrativo em `rtsm_dashboard`;
- separação definitiva entre frontend público, área do usuário e admin.

### Workspaces e comandos

Implementado no `package.json` raiz:

- comandos para build, typecheck, testes e Prisma da API;
- comandos para desenvolvimento, typecheck e build do web;
- scripts de governança `prepare`, `commitlint` e `lint-staged`;
- workspaces npm para `apps/*` e `packages/*`.

### TypeScript e configurações

Implementado:

- `tsconfig.json` raiz com referências de projeto;
- configuração de typecheck dedicada do web;
- preservação da configuração da API com caminho de CI usando `tsconfig.build.json`;
- documentação do comportamento conhecido de `api:typecheck` quando usa `tsconfig.json`.

### CI

Implementado:

- workflow `CI` para PRs destinados a `develop` e `master`;
- job `Commit validation` com Commitlint;
- job `API validation` com instalação, Prisma generate, typecheck da API, Vitest,
  build da API, typecheck do web e build do web;
- permissões mínimas `contents: read` no CI principal.

Validado remotamente na PR #1:

- `Commit validation`: sucesso;
- `API validation`: sucesso.

### Conventional Commits

Implementado:

- `commitlint.config.cjs`;
- configuração baseada em `@commitlint/config-conventional`;
- tipos permitidos: `feat`, `fix`, `docs`, `refactor`, `perf`, `test`, `build`,
  `ci`, `chore` e `revert`;
- limite de 100 caracteres em corpo e rodapé;
- validação no hook `commit-msg` e no CI.

### Husky e lint-staged

Implementado:

- `.husky/commit-msg` para Commitlint;
- `.husky/pre-commit` executando lint-staged com `--no-stash`;
- `.husky/pre-push` bloqueando push local direto para `refs/heads/develop` e
  `refs/heads/master`;
- `lint-staged.config.cjs` com validação somente leitura para arquivos staged.

O hook `pre-push` examina o ref remoto de destino. Assim, bloqueia casos como
`HEAD:master`, `HEAD:develop`, `feature/test:master` e `feature/test:develop`.

Limitação validada e documentada: hooks locais podem ser ignorados com
`--no-verify` e não substituem branch protection server-side.

### Fluxo develop → master

Implementado:

- workflow `Release flow guard`;
- job `Enforce develop source` para PRs destinados a `master`;
- origem válida exata: `hltav/rt-sports-manager:develop`;
- rejeição de branches `feature/*`, `fix/*`, `chore/*`, `hotfix/*`,
  `release/*`, `dev`, `development`, `feature/develop` e forks com branch
  chamada `develop`;
- auditoria em pushes para `develop` e `master` usando Pull Requests associados
  ao commit via API do GitHub;
- falha informativa quando o PR associado não pode ser identificado com segurança.

O fluxo adotado é:

```text
feature/fix/chore -> Pull Request -> develop
develop -> validação integrada
develop -> Pull Request -> master
master -> release controlada
```

### Documentação criada

Implementado:

- `README.md` com objetivo, requisitos, estrutura, comandos e links;
- `CONTRIBUTING.md` com fluxo de contribuição, commits, PRs, validações,
  segredos e revisão;
- `docs/README.md`;
- `docs/ARCHITECTURE.md`;
- `docs/DEVELOPMENT.md`;
- `docs/adr/README.md`;
- `docs/adr/0000-template.md`;
- `docs/monorepo-foundation.md`;
- `.github/pull_request_template.md`;
- este documento de encerramento em `docs/changes/RTS-60.md`.

### Segurança de arquivos e segredos

Implementado e documentado:

- orientação para não versionar `.env`, certificados, chaves privadas, tokens,
  caches, `node_modules`, `.next`, `dist`, coverage ou `*.tsbuildinfo`;
- preservação do workflow `Deploy to VPS` sem disparo automático;
- nenhuma alteração de deploy executada na RTS-60.

Observação: referências a nomes de variáveis e ao `GITHUB_TOKEN` padrão do GitHub
Actions são documentadas ou usadas pelo runtime do Actions. Não foram registrados
valores sensíveis neste documento.

## Arquivos principais

Principais arquivos alterados ou criados na branch da RTS-60:

- `.github/workflows/ci.yml`
- `.github/workflows/release-flow-guard.yml`
- `.github/pull_request_template.md`
- `.husky/commit-msg`
- `.husky/pre-commit`
- `.husky/pre-push`
- `commitlint.config.cjs`
- `lint-staged.config.cjs`
- `package.json`
- `package-lock.json`
- `tsconfig.json`
- `apps/api/tsconfig.json`
- `apps/web/**`
- `README.md`
- `CONTRIBUTING.md`
- `docs/**`

Alterações locais preservadas e não pertencentes ao encerramento documental:

- `.cspell/custom-dictionary-workspace.txt`;
- `.vscode/settings.json`;
- `tsconfig.build.tsbuildinfo`;
- `tsconfig.tsbuildinfo`.

## Comandos disponíveis

Comandos principais a partir da raiz:

```bash
npm ci
npm run api:prisma:generate
npm run api:build
npm run api:typecheck
npm run api:vitest
npm run api:jest
npm run api:lint
npm run api:start:dev
npm run web:typecheck
npm run web:build
npm run web:dev
```

Comandos de validação usados pelo CI:

```bash
npm run api:prisma:generate
npm exec --workspace apps/api -- tsc --project tsconfig.build.json --noEmit --incremental false
PASSWORD_PEPPER=ci-test-pepper npm run api:vitest
npm run api:build
npm run web:typecheck
npm run web:build
```

## Validações executadas

| Validação                       | Comando                                                                                           | Resultado                                                                    |
| ------------------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Instalação                      | `npm ci`                                                                                          | passou em execução anterior da RTS-60                                        |
| Prisma Client                   | `npm run api:prisma:generate`                                                                     | passou                                                                       |
| Typecheck API no caminho de CI  | `npm exec --workspace apps/api -- tsc --project tsconfig.build.json --noEmit --incremental false` | passou                                                                       |
| Typecheck API pelo script curto | `npm run api:typecheck`                                                                           | falhou por baseline conhecido em specs antigas incluídas por `tsconfig.json` |
| Testes API                      | `PASSWORD_PEPPER=ci-test-pepper npm run api:vitest`                                               | passou, 7 arquivos / 31 testes                                               |
| Build API                       | `npm run api:build`                                                                               | passou                                                                       |
| Typecheck web                   | `npm run web:typecheck`                                                                           | passou                                                                       |
| Build web                       | `npm run web:build`                                                                               | passou                                                                       |
| YAML dos workflows              | parse de `ci.yml`, `deploy-master.yml` e `release-flow-guard.yml`                                 | passou                                                                       |
| Commitlint válido               | mensagem convencional com `Refs: RTS-60`                                                          | passou                                                                       |
| Commitlint inválido             | mensagem sem tipo                                                                                 | falhou como esperado                                                         |
| Hook `commit-msg`               | entradas válida e inválida                                                                        | passou/falhou como esperado                                                  |
| Hook `pre-commit`               | `.husky/pre-commit` com lint-staged `--no-stash`                                                  | passou                                                                       |
| Hook `pre-push`                 | entradas simuladas via stdin                                                                      | permitiu branches/tags e bloqueou `develop`/`master`                         |
| Guard de release                | simulações da matriz de origem/destino                                                            | passou                                                                       |
| Checks remotos da PR            | `gh pr view 1 --json statusCheckRollup`                                                           | `Commit validation` e `API validation` com sucesso                           |

## Fluxo Git adotado

Commits existentes na branch da PR #1 em relação a `origin/develop`:

```text
2e0154d ci: validate pull requests for develop and master
7c9eeba chore(monorepo): complete RTS-60 foundation
325eb20 docs: standardize foundation docs in Portuguese
0dc2cf4 chore(governance): standardize commits and documentation
c73d99f ci(governance): enforce develop before master
```

A PR #1 permanece:

- estado: aberta;
- draft: não;
- base: `develop`;
- head: `hudsonlimatavares/rts-60-infra-consolidar-monorepo-e-ambiente-docker-do-rt-sports`.

## Limitações do plano GitHub

O repositório privado não possui branch protection ou rulesets server-side ativos
no plano atual. Portanto, o GitHub não impede tecnicamente, por si só:

- push direto em `develop` ou `master`;
- force push;
- exclusão de branches;
- merge indevido.

A política implementada é defesa em profundidade:

- hooks locais com Husky;
- Commitlint;
- lint-staged;
- CI;
- guard de PR para `develop -> master`;
- auditoria pós-push;
- documentação e revisão manual.

O job de auditoria detecta violação após o push. Ele não consegue impedir o push
sem branch protection server-side.

## Itens explicitamente fora do escopo

- deploy de produção;
- execução do workflow `Deploy to VPS`;
- criação de Dockerfiles, Compose de produção ou reverse proxy;
- migração do frontend administrativo;
- migração completa da área do usuário;
- implantação dos serviços Python e Go;
- extração real de contratos e pacotes compartilhados;
- alteração de regras de negócio da API;
- alteração de migrations existentes;
- correção de vulnerabilidades reportadas por npm/GitHub.

## Issues desbloqueadas ou relacionadas

- RTS-61: serviço Python de analytics, ainda fora do escopo;
- RTS-62: serviço Go de processamento, ainda fora do escopo;
- RTS-65: separação definitiva de frontends;
- RTS-66: migração do frontend administrativo;
- RTS-67: migração completa da área do usuário;
- RTS-68: RBAC, cookies e CORS para múltiplos frontends;
- RTS-69: extração de pacotes e contratos compartilhados;
- RTS-70: Dockerfiles, Compose, reverse proxy e publicação.

## Riscos e pendências

- `npm run api:typecheck` ainda falha quando usa `apps/api/tsconfig.json`, por
  incluir specs antigas com erros de baseline. O caminho de CI com
  `tsconfig.build.json` passou.
- O smoke test da API não foi executado porque a aplicação inicializa Prisma,
  Redis cache e filas BullMQ, exigindo serviços externos.
- O smoke HTTPS não foi executado porque não foi criada configuração local de
  certificado.
- Vulnerabilidades reportadas por npm/GitHub permanecem como trabalho separado.
- Sem branch protection server-side, a política depende de CI, hooks locais,
  auditoria e disciplina operacional.

## Evidências

- PR #1: <https://github.com/hltav/rt-sports-manager/pull/1>
- Último commit auditado da RTS-60: `c73d99f`
- Checks remotos confirmados na PR #1:
  - `Commit validation`: sucesso;
  - `API validation`: sucesso.
- Branch local confirmada:
  `hudsonlimatavares/rts-60-infra-consolidar-monorepo-e-ambiente-docker-do-rt-sports`
- Base confirmada da PR: `develop`
- Workflow `Deploy to VPS`: permaneceu manual via `workflow_dispatch`.
- Nenhum merge ou deploy foi executado durante o encerramento documental.

## Critérios de aceite

- [x] Monorepo com workspaces npm consolidado na raiz.
- [x] API NestJS preservada em `apps/api`.
- [x] Landing page atual isolada em `apps/web`.
- [x] Comandos de API e web disponíveis a partir da raiz.
- [x] CI validando commits, API e web em Pull Requests.
- [x] Commitlint configurado.
- [x] Husky configurado para `commit-msg`, `pre-commit` e `pre-push`.
- [x] lint-staged configurado sem correção automática ampla.
- [x] Fluxo `develop -> master` reforçado por guard de PR.
- [x] Pushes em `develop` e `master` auditados após o push.
- [x] Documentação de arquitetura, desenvolvimento, contribuição e ADR criada.
- [x] Template de PR criado.
- [x] Documentação final da RTS-60 criada.
- [x] Ausência de deploy confirmada.
- [x] Limitação de ausência de enforcement server-side documentada.
