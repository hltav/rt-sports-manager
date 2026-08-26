# RT Sports Manager

O RT Sports Manager está sendo organizado como monorepo. O backend NestJS
existente continua sendo a aplicação executável atual e agora vive em
`apps/api`.

## Objetivo

O RT Sports Manager centraliza gestao de banca, eventos, resultados e
integracoes esportivas para apoiar operacoes de apostas com dados auditaveis.
Esta fundacao organiza o repositorio para que API, landing page, servicos
futuros e pacotes compartilhados possam evoluir com fronteiras claras.

## Requisitos

- Node.js 22 ou versao compativel com o CI.
- npm.
- PostgreSQL e Redis para execucao completa da API em desenvolvimento.
- Variaveis locais baseadas em `apps/api/.env.example`, sem versionar valores
  sensiveis.

## Instalacao

```bash
npm ci
npm run api:prisma:generate
```

## Estrutura

```text
apps/
  api/                  Backend NestJS existente
  web/                  Landing page atual, isolada do frontend administrativo
services/
  processing-go/        Serviço Go de processamento interno via gRPC
  analytics-python/     Serviço Python de analytics planejado
packages/
  contracts/            Contratos OpenAPI, Protobuf e eventos
  ui/                   Reservado para UI compartilhada apos analise do frontend
  types/                Reservado para tipos TypeScript compartilhados
  eslint-config/        Reservado para configuracao ESLint compartilhada
  typescript-config/    Reservado para configuracao TypeScript compartilhada
infra/
  docker/               Artefatos Docker futuros
  compose/              Arquivos Compose futuros
  monitoring/           Artefatos futuros de observabilidade
  deploy/               Artefatos futuros de publicacao
docs/                   Documentacao do projeto
```

## Gerenciador de Pacotes

O repositorio usa npm. O lockfile canonico e o `package-lock.json` da raiz;
`apps/api` nao mantem um lockfile independente.

## Comandos

A partir da raiz do repositorio:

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

O backend tambem pode ser executado a partir de `apps/api` com seus scripts
locais:

```bash
npm run build
npm run tsc:build -- --noEmit --incremental false
npm run vitest:run
npm run jest
npm run lint
npm run start:dev
```

## Backend

O backend atual e uma API NestJS usando Prisma e PostgreSQL. Ele inclui os
modulos existentes de autenticacao, usuarios, gestao de banca, eventos,
monitoramento, integracoes de dados esportivos, upload de imagens, filas e
templates de e-mail.

O schema e as migrations do Prisma foram movidos para `apps/api/prisma` sem
alteracoes de conteudo. A API espera variaveis de ambiente em `apps/api/.env`
quando executada com `apps/api` como diretorio de trabalho. Use
`apps/api/.env.example` como template sem dados sensiveis.

## Servicos

`services/processing-go` contem o primeiro servico interno em Go via gRPC,
com contrato Protobuf versionado em `packages/contracts/protobuf`.

`services/analytics-python` ainda e apenas placeholder e nao contem
implementacao nesta etapa.

## Frontend

`apps/web` contem a landing page publica atual como workspace Next.js
independente. Ela fica intencionalmente separada do frontend administrativo
existente em `rtsm_dashboard`, que nao foi migrado nesta etapa.

## Decisoes Pendentes

- A separacao/migracao dos frontends administrativo e do usuario continua
  pendente.
- Docker/containerizacao da API continua pendente. A RTS-62 adiciona apenas
  Compose local e Dockerfile do servico `processing-go`.
- Pacotes compartilhados permanecem como placeholders ate a analise dos
  limites do frontend e dos contratos, exceto pelo contrato Protobuf inicial.
- Algumas questoes preexistentes de typecheck, lint e cobertura Jest continuam
  como baseline e nao foram corrigidas durante a migracao estrutural.

## Documentacao

- [Indice da documentacao](./docs/README.md)
- [Arquitetura](./docs/ARCHITECTURE.md)
- [Desenvolvimento](./docs/DEVELOPMENT.md)
- [Contribuindo](./CONTRIBUTING.md)
