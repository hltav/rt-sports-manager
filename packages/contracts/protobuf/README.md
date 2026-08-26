# Protobuf

Versioned Protobuf contracts shared by RT Sports Manager services.

## Processing v1

The first contract lives at `processing/v1/processing.proto` and defines the
internal `rtsports.processing.v1.ProcessingService`.

Current RPCs:

- `Check`: minimal service health/readiness RPC.
- `NormalizeText`: deterministic processing RPC used to validate gRPC
  connectivity, errors, cancellation and generated stubs without moving product
  business rules to Go.

## Go stubs

Generated Go stubs are committed under `services/processing-go/gen/go`.
Regenerate them from the service module:

```bash
cd services/processing-go
go generate ./...
```

## Node stubs

The Node compatibility stub lives in `node/gen/processing-v1.mjs` and is
generated from the same `.proto` file without adding runtime dependencies:

```bash
npm --prefix packages/contracts/protobuf/node run generate
npm --prefix packages/contracts/protobuf/node test
```
