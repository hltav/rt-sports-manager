FROM node:24-alpine AS deps

WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY apps/web_admin/package.json apps/web_admin/package.json

RUN npm ci --workspace @rt-sports-manager/api --include-workspace-root --no-audit

FROM node:24-alpine AS builder

WORKDIR /app

ARG DATABASE_URL
ENV DATABASE_URL=${DATABASE_URL:-postgresql://postgres:postgres@localhost:5432/rt_sports_build}

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/api/node_modules ./apps/api/node_modules
COPY package.json package-lock.json tsconfig.json ./
COPY apps/api ./apps/api
COPY packages/contracts/protobuf ./packages/contracts/protobuf

RUN npm run api:prisma:generate
RUN npm run api:build

FROM node:24-alpine AS prod-deps

WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY apps/web_admin/package.json apps/web_admin/package.json

RUN npm ci --workspace @rt-sports-manager/api --include-workspace-root --no-audit
RUN npm prune --workspace @rt-sports-manager/api --include-workspace-root --omit=dev --no-audit

FROM node:24-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV NODE_PATH=/app/apps/api/dist

RUN addgroup -S nodejs && adduser -S nestjs -G nodejs

COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=prod-deps /app/apps/api/node_modules ./apps/api/node_modules
COPY --from=builder --chown=nestjs:nodejs /app/apps/api/dist ./apps/api/dist
COPY --from=builder --chown=nestjs:nodejs /app/apps/api/src/generated ./apps/api/src/generated
COPY --from=builder --chown=nestjs:nodejs /app/packages/contracts/protobuf ./packages/contracts/protobuf

RUN mkdir -p /app/public/uploads/avatars && chown -R nestjs:nodejs /app/public

USER nestjs

EXPOSE 3000

HEALTHCHECK --interval=10s --timeout=5s --retries=6 --start-period=20s CMD ["node", "-e", "fetch('http://127.0.0.1:3000/health/liveness').then((r)=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]

CMD ["node", "apps/api/dist/main.js"]
