# Monorepo Foundation Notes

This stage keeps the existing NestJS backend in `apps/api`, preserves the
current landing page in `apps/web`, and creates the minimum monorepo foundation.

## Preserved

- NestJS backend business logic.
- Prisma schema and migrations.
- Existing tests, including preexisting failing checks.
- Current `apps/web` landing page.
- npm package manager.
- Root GitHub Actions workflow location.

## Not Implemented

- Administrative frontend migration from `rtsm_dashboard`.
- Definitive frontend split beyond the current landing workspace.
- Go or Python services.
- Shared UI components.
- API contracts.
- Dockerfile or Compose runtime.
- Payment, AI or production database changes.
