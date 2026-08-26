# Compose

Local Compose files for development-only service checks.

## processing-go

```bash
docker compose -f infra/compose/processing-go.compose.yml up --build processing-go
```

This starts only the internal Go gRPC service and does not configure remote
infrastructure, secrets or deployment.
