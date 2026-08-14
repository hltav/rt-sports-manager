# AGENTS.md

## Repository Structure

- `apps/api`: existing NestJS backend. Keep it runnable in isolation.
- `apps/web`: reserved for the future frontend import.
- `services/processing-go`: planned Go processing service, not implemented.
- `services/analytics-python`: planned Python analytics service, not implemented.
- `packages/*`: reserved shared packages and future contracts.
- `infra/*`: future infrastructure assets.
- `.github/workflows`: GitHub Actions workflows remain at the repository root.

## Commands

- Install: `npm ci`
- Prisma: `npm run api:prisma:generate`
- Build API: `npm run api:build`
- Typecheck API: `npm run api:typecheck`
- Vitest API: `npm run api:vitest`
- Jest API: `npm run api:jest`
- Lint API: `npm run api:lint`
- Dev API: `npm run api:start:dev`

## Rules

- Preserve the existing NestJS backend behavior.
- Do not rewrite business rules, controllers, services, DTOs or Prisma schema
  without explicit authorization.
- Do not edit existing migrations.
- Do not add Go, Python, frontend, payment or AI implementations in foundation
  work.
- Do not commit secrets or `.env` files.
- Keep npm as the package manager until the frontend is analyzed.

## Completion Criteria

- The API installs through the root npm workspace.
- Prisma Client generation succeeds for `apps/api`.
- NestJS build results match the current baseline.
- Typecheck, lint and tests are run and compared with baseline.
- Any remaining failures are documented as preexisting or newly introduced.
