# Processing Go Service

Internal gRPC service for deterministic, performance-sensitive processing
workloads. NestJS remains the external API and the owner of product business
rules.

## Contract

The Protobuf contract is versioned at:

```text
../../packages/contracts/protobuf/processing/v1/processing.proto
```

Generated Go stubs live in `gen/go` and are reproducible with:

```bash
go generate ./...
```

## Local Development

```bash
go generate ./...
go test ./...
go build ./...
go run ./cmd/processing-go
```

Environment variables:

- `PROCESSING_GO_GRPC_ADDR`: listen address. Default: `:50051`.
- `PROCESSING_GO_VERSION`: version string returned by `Check`. Default: `dev`.
- `PROCESSING_GO_RPC_TIMEOUT`: default server-side RPC timeout. Default: `2s`.
- `PROCESSING_GO_SHUTDOWN_TIMEOUT`: graceful shutdown timeout. Default: `5s`.

## Smoke

After starting the service, call the healthcheck RPC with a gRPC client such as
`grpcurl`:

```bash
grpcurl -plaintext -d '{"clientName":"local"}' localhost:50051 rtsports.processing.v1.ProcessingService/Check
```

## Compose

The canonical core Compose file is defined at the repository root:

```text
../../compose.yml
```

Run the complete core with:

```bash
docker compose up --build
```
