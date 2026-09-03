# RTS-63 — Implementation Map

Status: `IMPLEMENTED_PENDING_FINAL_RUNTIME_ENVS`

## Contexto da execução

A RTS-63 integra a API NestJS ao serviço interno `processing-go` via gRPC e
consolida o core executável do monorepo em um Compose canônico na raiz.

A execução ocorreu na worktree exclusiva da RTS-63:

`hudsonlimatavares/rts-63-backendinfra-docker-core`

O escopo atualizado foi auditado no Linear em `RTS-63`, com status `In Progress`
e prioridade `Urgent`.

## Estado inicial auditado

- `processing-go` já existia com módulo Go, Dockerfile, stubs gerados e contrato
  Protobuf em `packages/contracts/protobuf/processing/v1/processing.proto`.
- O contrato `rtsports.processing.v1.ProcessingService` já expunha `Check` e
  `NormalizeText`.
- A API NestJS não possuía cliente gRPC registrado para `processing-go`.
- A API não possuía `apps/api/Dockerfile`.
- A raiz não possuía Compose canônico para subir `api`, `web`, `web_admin` e
  `processing-go` juntos.
- Existiam Compose files focados em `infra/compose`, mas eles exigiam comandos
  separados.
- `/health/liveness` já existia sem dependência de banco.
- `/health/readiness` já validava Prisma.
- `prisma.config.ts` exigia `DATABASE_URL` até para carregar configuração,
  bloqueando `prisma generate` sem credencial real.
- `next build` falhava nos frontends com
  `Could not parse output from TypeScript's --showConfig`.

## Arquitetura alvo

```text
web / browser
    |
    | REST
    v
api (NestJS)
    |
    | gRPC
    v
processing-go
```

PostgreSQL e Redis/Valkey permanecem externos nesta etapa e são configurados
somente por variáveis de ambiente.

## Decisões tomadas

- REST permanece o contrato externo consumido pelos frontends.
- gRPC fica restrito à comunicação interna `api -> processing-go`.
- A API resolve `processing-go` por DNS Docker no Compose:
  `processing-go:50051`.
- O healthcheck Docker da API usa `/health/liveness`, porque readiness depende
  de serviços externos.
- `/health/readiness` valida banco e `processing-go`, cobrindo a integração gRPC
  sem expor RPC ao frontend.
- `prisma generate` usa uma URL PostgreSQL sintaticamente válida e descartável
  apenas quando `DATABASE_URL` não existe:
  `postgresql://postgres:postgres@localhost:5432/rt_sports_build`.
- Essa URL não é usada como runtime da API; `PrismaService` continua exigindo
  `DATABASE_URL` real para iniciar.
- `next build` passou a usar a API TypeScript do Next
  (`experimental.useTypeScriptCli: false`) porque a CLI retornava `stdout` vazio
  para o parser interno do Next, embora `tsc --showConfig` manual emitisse JSON
  válido.
- As alterações automáticas exigidas pelo Next 16 em `tsconfig.json` e
  `next-env.d.ts` foram mantidas após validação dos builds.

## Arquivos criados

| Caminho                                                           | Responsabilidade                                       |
| ----------------------------------------------------------------- | ------------------------------------------------------ |
| `compose.yml`                                                     | Compose canônico do core inteiro                       |
| `.env.core.example`                                               | Referência sem secrets das variáveis mínimas           |
| `apps/api/Dockerfile`                                             | Dockerfile multi-stage da API em Node 24               |
| `apps/api/src/modules/processing/processing.constants.ts`         | Constantes do cliente gRPC                             |
| `apps/api/src/modules/processing/processing.types.ts`             | Tipos TypeScript do contrato gRPC usado pela API       |
| `apps/api/src/modules/processing/processing.config.ts`            | Resolução de proto path, URL e timeout                 |
| `apps/api/src/modules/processing/processing.module.ts`            | Registro do cliente gRPC NestJS                        |
| `apps/api/src/modules/processing/processing.service.ts`           | Facade interna com deadline e normalização de erro     |
| `apps/api/src/modules/processing/processing.service.jest.spec.ts` | Testes de contrato, integração gRPC em memória e erros |
| `docs/plans/RTS-63-implementation-map.md`                         | Este mapa de implementação                             |

## Arquivos alterados

| Caminho                                            | Alteração                                                               |
| -------------------------------------------------- | ----------------------------------------------------------------------- |
| `apps/api/package.json`                            | Dependências gRPC diretas da API                                        |
| `package-lock.json`                                | Lockfile das dependências gRPC                                          |
| `apps/api/nest-cli.json`                           | Assets `.hbs` do mailer copiados para a árvore correta do `dist`        |
| `apps/api/prisma.config.ts`                        | Fallback descartável para `prisma generate` sem banco real              |
| `apps/api/src/libs/services/mailer/mail.module.ts` | Resolve templates via `__dirname` no runtime compilado                  |
| `apps/api/src/modules/health/health.module.ts`     | Importa `ProcessingModule`                                              |
| `apps/api/src/modules/health/health.controller.ts` | Readiness passa a validar `processing-go`                               |
| `apps/api/src/modules/users/users.module.ts`       | Importa `CryptoModule` para resolver `PasswordService` pelo módulo dono |
| `apps/api/src/libs/common/guards/roles.guard.ts`   | Respeita `@Public()` como o `JwtAuthGuard`                              |
| `apps/web/next.config.mjs`                         | Usa API TypeScript em vez de CLI no build Next                          |
| `apps/web/tsconfig.json`                           | Ajustes exigidos pelo Next 16                                           |
| `apps/web/next-env.d.ts`                           | Atualização gerada pelo Next 16                                         |
| `apps/web_admin/next.config.mjs`                   | Usa API TypeScript em vez de CLI no build Next                          |
| `apps/web_admin/tsconfig.json`                     | Ajustes exigidos pelo Next 16                                           |
| `apps/web_admin/next-env.d.ts`                     | Atualização gerada pelo Next 16                                         |
| `infra/compose/README.md`                          | Documenta o Compose canônico da raiz                                    |
| `services/processing-go/README.md`                 | Aponta para o Compose canônico                                          |

## Integração NestJS -> processing-go

- `ProcessingModule` registra cliente `Transport.GRPC` usando o protobuf
  existente.
- `PROCESSING_GO_GRPC_URL` controla o endereço do serviço.
- `PROCESSING_GO_GRPC_TIMEOUT_MS` controla o timeout/deadline por chamada.
- `PROCESSING_GO_CLIENT_NAME` identifica o cliente interno.
- `PROCESSING_GO_SHARED_SECRET` pode ser enviado como bearer metadata, sem valor
  hardcoded.
- `ProcessingService.check()` chama o RPC `Check`.
- `ProcessingService.normalizeText()` chama o RPC `NormalizeText`.
- Timeouts e falhas gRPC são convertidos para erro controlado de serviço
  indisponível.

## Estratégia Docker

- `apps/api/Dockerfile` usa Node 24 e multi-stage.
- O build usa npm workspaces da raiz.
- O build executa `npm run api:prisma:generate`.
- O build executa `npm run api:build`.
- Nenhuma migration, `prisma db push` ou `migrate reset` é executado.
- A URL descartável de Prisma só existe para geração de client quando
  `DATABASE_URL` não foi fornecida.
- O runtime da API não embute secret nem URL real de banco.
- O container da API usa `/health/liveness` como healthcheck.

## Compose único

O Compose canônico fica em `compose.yml` na raiz e inclui:

- `api`
- `web`
- `web_admin`
- `processing-go`

O comando canônico é:

```bash
docker compose up --build
```

## Variáveis de ambiente

Variáveis documentadas em `.env.core.example`:

- `API_PORT`
- `WEB_PORT`
- `WEB_ADMIN_PORT`
- `DATABASE_URL`
- `JWT_SECRET`
- `PASSWORD_PEPPER`
- `ENCRYPTION_MASTER_KEY`
- `SEARCH_KEY`
- `REDIS_HOST`
- `REDIS_PORT`
- `REDIS_PASSWORD`
- `REDIS_URL`
- `REDIS_PUBLIC_URL`
- `WEB_NEXT_PUBLIC_API_URL`
- `WEB_ADMIN_NEXT_PUBLIC_API_URL`
- `CORS_ALLOWED_ORIGINS`
- `PROCESSING_GO_VERSION`
- `PROCESSING_GO_RPC_TIMEOUT`
- `PROCESSING_GO_SHUTDOWN_TIMEOUT`
- `PROCESSING_GO_GRPC_TIMEOUT_MS`
- `PROCESSING_GO_SHARED_SECRET`
- `THESPORTSDB_KEY`
- `APISPORTS_API_KEY`
- `SPORTRADAR_API_KEY`
- `FRONTEND_URL`
- `MAIL_HOST`
- `MAIL_PORT`
- `MAIL_SECURE`
- `MAIL_USER`
- `MAIL_PASS`
- `MAIL_FROM`
- `MAIL_FROM_NAME`
- `MAIL_SUPPORT`
- `MAIL_FINANCE`
- `MAIL_ADMIN`
- `MAIL_NO_REPLY`

## Healthchecks

- `processing-go`: `nc -z 127.0.0.1 50051`.
- `api`: HTTP em `/health/liveness`.
- `web`: HTTP em `/`.
- `web_admin`: HTTP em `/login`.
- `api` depende de `processing-go` healthy.
- `web` e `web_admin` dependem da API healthy.

## Validações executadas

- `npm ci --include-workspace-root --no-audit`
- `npm run api:prisma:generate`
- `npm run api:typecheck`
- `npm run api:build`
- `npm run web:typecheck`
- `npm run web:build`
- `npm run web-admin:typecheck`
- `npm run web-admin:build`
- `npm exec --workspace apps/api -- jest processing.service.jest.spec.ts --runInBand --coverage=false`
- `go test ./...`
- `go build ./...`
- `docker compose config`
- `docker compose build`
- `docker compose up --build`
- `docker ps --format '{{.Names}} {{.Status}}'`
- `curl -fsS http://localhost:3000/health/liveness`
- `curl -fsS http://localhost:3000/health/readiness`
- `curl -I -fsS http://localhost:3001/`
- `curl -I -fsS http://localhost:3002/login`
- `find apps/api/dist -name '*.hbs' -print`
- `docker compose build api`
- `docker compose up -d`
- `docker compose exec api find /app -name 'email-confirmation.hbs' -print`
- `curl -i -sS -X POST http://localhost:3000/auth/register ...`

## Riscos e limitações

- `docker compose up --build` depende de runtime envs reais para a API iniciar
  contra PostgreSQL, Redis/Valkey e secrets já obrigatórias do backend.
- `PrismaService` mantém `DATABASE_URL` obrigatório em runtime.
- O primeiro bloqueio observado no `up` sem envs reais foi
  `PASSWORD_PEPPER não está definido nas variáveis de ambiente`.
- Pela auditoria de boot da API, também são necessários `JWT_SECRET`,
  `ENCRYPTION_MASTER_KEY`, `SEARCH_KEY`, `THESPORTSDB_KEY` e
  `APISPORTS_API_KEY`.
- `SPORTRADAR_API_KEY` é usada por integração existente de dados esportivos e
  foi documentada/passada pelo Compose sem valor real.
- O `MailModule` existente exige `MAIL_HOST`, `MAIL_USER`, `MAIL_PASS` e
  `MAIL_FROM` no bootstrap; essas envs foram documentadas e passadas pelo
  Compose sem valores reais.
- Com as envs de runtime fornecidas pelo ambiente, `processing-go`, `api`, `web`
  e `web_admin` chegaram ao estado `healthy`.
- O template `email-confirmation.hbs` existe no runtime em
  `/app/apps/api/dist/libs/services/mailer/templates/email-confirmation.hbs`.
- As URLs reais do Railway `local_test` não foram inventadas nem versionadas.
- O segredo opcional `PROCESSING_GO_SHARED_SECRET` não foi definido.
- O fallback descartável do Prisma serve apenas para geração de client; não
  representa banco local funcional.

## Critérios de aceite

- Compose único na raiz existe e inclui os quatro serviços do core.
- API e frontends permanecem em containers separados.
- `processing-go` permanece em container próprio e não expõe gRPC ao frontend.
- API usa DNS interno Docker para gRPC.
- Frontends seguem consumindo REST.
- Prisma Client é gerado no build sem conexão real com banco.
- Nenhuma migration automática é executada.
- Healthchecks existem para os quatro serviços.
- Variáveis mínimas estão documentadas sem secrets.
- Build, typecheck e testes aplicáveis foram validados até o limite dos envs
  externos disponíveis.

## Fora do escopo

- Prometheus, Grafana, Loki ou observabilidade.
- `analytics-python`.
- IA.
- Deploy.
- Novas features de produto.
- Mudança de migrations existentes.
- Alteração de regra de negócio, RBAC, cookies, CORS ou contrato REST público.
