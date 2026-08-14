# RT Sports Manager API

This directory contains the existing NestJS backend moved from the repository
root. Business logic, Prisma schema and migrations are preserved.

## Local Setup

From the repository root:

```bash
npm ci
npm run api:prisma:generate
npm run api:build
```

From this directory:

```bash
npm run build
npm run start:dev
```

Create `apps/api/.env` from `.env.example` before running the API with real
external services. Do not commit `.env`.

## Notes

- Prisma lives in `apps/api/prisma`.
- Public uploads live in `apps/api/public`.
- Email templates are copied from `src/libs/services/mailer/templates` into
  `dist/libs/services/mailer/templates` during build.
- No Dockerfile is present yet; API containerization is a later task.
