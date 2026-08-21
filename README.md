# RT Sports Manager

RT Sports Manager is being organized as a monorepo. The existing NestJS backend
remains the current runnable application and now lives in `apps/api`.

## Structure

```text
apps/
  api/                  Existing NestJS backend
  web/                  Current landing page, isolated from the admin frontend
services/
  processing-go/        Planned Go processing service
  analytics-python/     Planned Python analytics service
packages/
  contracts/            Planned OpenAPI, Protobuf and event contracts
  ui/                   Reserved for shared UI after frontend analysis
  types/                Reserved for shared TypeScript types
  eslint-config/        Reserved for shared ESLint configuration
  typescript-config/    Reserved for shared TypeScript configuration
infra/
  docker/               Future Docker assets
  compose/              Future Compose files
  monitoring/           Future observability assets
  deploy/               Future deployment assets
docs/                   Project documentation
```

## Package Manager

The repository currently uses npm. The canonical lockfile is the root
`package-lock.json`; `apps/api` does not keep an independent lockfile.

## Commands

From the repository root:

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

The backend can also be run from `apps/api` with its local scripts:

```bash
npm run build
npm run tsc:build -- --noEmit --incremental false
npm run vitest:run
npm run jest
npm run lint
npm run start:dev
```

## Backend

The current backend is a NestJS API using Prisma and PostgreSQL. It includes the
existing modules for authentication, users, bankroll management, events,
monitoring, sports data integrations, image uploads, queues and email templates.

The Prisma schema and migrations were moved to `apps/api/prisma` without content
changes. The API expects environment variables from `apps/api/.env` when run
with `apps/api` as the working directory. Use `apps/api/.env.example` as the
non-sensitive template.

## Planned Services

`services/processing-go` and `services/analytics-python` are placeholders only.
They do not contain implementations in this stage.

## Frontend

`apps/web` contains the current public landing page as an independent Next.js
workspace. It is intentionally separate from the existing administrative
frontend in `rtsm_dashboard`, which has not been migrated in this stage.

## Pending Decisions

- Administrative and user frontend separation/migration is pending.
- Docker/containerization for the API is pending; no Dockerfile was created in
  this stage.
- Shared packages are placeholders until the frontend and contract boundaries
  are analyzed.
- Some preexisting typecheck, lint and Jest coverage issues remain as baseline
  and were not fixed during the structural migration.
