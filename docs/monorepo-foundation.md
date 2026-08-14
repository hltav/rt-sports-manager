# Monorepo Foundation Notes

This stage only moves the existing NestJS backend to `apps/api` and creates the
minimum monorepo foundation.

## Preserved

- NestJS backend business logic.
- Prisma schema and migrations.
- Existing tests, including preexisting failing checks.
- npm package manager.
- Root GitHub Actions workflow location.

## Not Implemented

- Frontend import.
- Go or Python services.
- Shared UI components.
- API contracts.
- Dockerfile or Compose runtime.
- Payment, AI or production database changes.
