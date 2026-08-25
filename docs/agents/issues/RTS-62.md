# RTS-62 — Criar serviço de processamento e contrato gRPC

Status operacional: `execution-ready`

## Objetivo

Criar `services/processing-go` e o primeiro contrato gRPC/Protobuf, mantendo NestJS como API externa e orquestrador.

## Escopo autorizado

- Criar estrutura mínima de `services/processing-go`.
- Definir primeiro contrato Protobuf em `packages/contracts/protobuf`.
- Gerar/organizar stubs Go e Node conforme tooling real do repo.
- Implementar healthcheck e um RPC mínimo determinístico.
- Implementar deadlines, cancelamento, erros e shutdown gracioso básicos.
- Adicionar testes mínimos do serviço e do contrato.
- Documentar build/run local.

## Fora do escopo

- Migrar regras de negócio do NestJS.
- Otimizar fixtures/API-Sports.
- Cache Valkey além do que já existir.
- Analytics/Python.
- Alterar API REST pública.

## Scout obrigatório

Confirmar estrutura atual de `services`, contratos existentes, versão Go, tooling Protobuf, scripts npm e decisões já registradas antes de escrever código.

## Validação mínima

- geração dos stubs;
- testes Go;
- build Go;
- validação de compatibilidade dos stubs Node;
- healthcheck/RPC mínimo quando ambiente permitir;
- `git diff --check`.

## Condição de parada

Parar se for necessário escolher contrato de negócio ainda não definido, alterar endpoint REST público ou introduzir infraestrutura remota/secrets.
