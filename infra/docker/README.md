# Docker

Docker assets for local, reproducible service builds.

## Frontends

The user frontend and administrative frontend are built as independent Next.js
standalone images:

```bash
docker build -f apps/web/Dockerfile -t rt-sports-web:local .
docker build -f apps/web_admin/Dockerfile -t rt-sports-web-admin:local .
```

Both builds use the repository root as context so npm can use the canonical
`package-lock.json`. The runtime images copy only the Next standalone output and
static assets for the selected app.

`NEXT_PUBLIC_API_URL` is a public browser-facing value and can be passed at build
time:

```bash
docker build \
  --build-arg NEXT_PUBLIC_API_URL=http://localhost:3000 \
  -f apps/web/Dockerfile \
  -t rt-sports-web:local \
  .
```

Do not pass secrets as build args or `NEXT_PUBLIC_*` values.
