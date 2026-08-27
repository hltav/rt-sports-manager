FROM node:22-alpine AS deps

WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY apps/web_admin/package.json apps/web_admin/package.json

RUN npm ci --workspace @rt-sports-manager/web-admin --include-workspace-root

FROM node:22-alpine AS builder

WORKDIR /app

ARG NEXT_PUBLIC_API_URL=http://localhost:3000
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/web_admin/node_modules ./apps/web_admin/node_modules
COPY package.json package-lock.json ./
COPY apps/web_admin ./apps/web_admin

RUN npm run build --workspace @rt-sports-manager/web-admin

FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup -S nodejs && adduser -S nextjs -G nodejs

COPY --from=builder --chown=nextjs:nodejs /app/apps/web_admin/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/web_admin/.next/static ./apps/web_admin/.next/static

USER nextjs

EXPOSE 3000

CMD ["node", "apps/web_admin/server.js"]
