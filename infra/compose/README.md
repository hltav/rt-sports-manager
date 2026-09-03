# Compose

The canonical core Compose file is now `compose.yml` at the repository root:

```bash
docker compose up --build
```

It starts independent containers for `api`, `web`, `web_admin` and
`processing-go`. PostgreSQL and Redis/Valkey remain external and must be
provided through environment variables. Use `.env.core.example` as the
non-secret reference for the minimum local variables.

Legacy per-area Compose files below remain as references for focused service
checks, but the root `compose.yml` is the canonical RTS-63 core entrypoint.

## frontends

```bash
docker compose -f infra/compose/frontends.compose.yml up --build web web_admin
```

This starts the user frontend on `http://localhost:3001` and the administrative
frontend on `http://localhost:3002`.

The default API URL compiled into the browser bundles is
`http://localhost:3000`. Override it with public, non-secret local values when
needed:

```bash
WEB_NEXT_PUBLIC_API_URL=http://localhost:3000 \
WEB_ADMIN_NEXT_PUBLIC_API_URL=http://localhost:3000 \
docker compose -f infra/compose/frontends.compose.yml up --build web web_admin
```

The services are intentionally separate:

- `web` builds from `apps/web/Dockerfile`.
- `web_admin` builds from `apps/web_admin/Dockerfile`.

Healthchecks perform HTTP requests against each frontend process. The Compose
file also defines local CPU and memory limits; these are development safeguards,
not production sizing.

## processing-go

```bash
docker compose -f infra/compose/processing-go.compose.yml up --build processing-go
```

This starts only the internal Go gRPC service and does not configure remote
infrastructure, secrets or deployment.
