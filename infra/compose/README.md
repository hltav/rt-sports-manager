# Compose

Local Compose files for development-only service checks.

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
