# Arquitetura

Este documento descreve apenas o estado confirmado do monorepo na fundacao da
RTS-60.

## Estado Atual

`apps/api` contem o backend NestJS existente. Ele concentra os modulos de
autenticacao, usuarios, banca, eventos, estatisticas, monitoramento, integracoes
esportivas, upload de imagens, cache, filas e e-mail.

`apps/web` contem a landing page publica atual em Next.js. Ela e um workspace
independente e nao representa a migracao completa da area do usuario nem do
painel administrativo.

## Estrutura Aprovada

```text
apps/
  api/
  web/
services/
  processing-go/
  analytics-python/
packages/
  contracts/
  ui/
  types/
  eslint-config/
  typescript-config/
infra/
  docker/
  compose/
  monitoring/
  deploy/
docs/
```

Diretorios em `services/`, `packages/` e `infra/` nasceram como placeholders na
fundacao do monorepo. `services/processing-go` agora contem o primeiro servico
interno via gRPC e `packages/contracts/protobuf` contem seu contrato inicial.

## Responsabilidades do NestJS

O NestJS permanece como API principal do produto. Ele segue responsavel por
regras de negocio existentes, persistencia via Prisma, endpoints HTTP,
autenticacao/autorizacao atuais, jobs ja presentes, cache, filas e integracoes
externas existentes.

## Fronteiras Futuras

O servico Go fica em `services/processing-go` e expoe somente gRPC interno.
NestJS permanece como API externa e orquestrador. O servico Python planejado
deve ficar em `services/analytics-python` quando a RTS-61 for executada.

Ainda nao ha reverse proxy, deploy ou contrato de negocio migrado para Go.

## Ainda Nao Implementado

- Migracao do frontend administrativo de `rtsm_dashboard`.
- Migracao completa da area do usuario.
- Separacao definitiva entre web publica, area do usuario e admin.
- RBAC, cookies e CORS para multiplos frontends.
- Pacotes compartilhados reais.
- Servico Python.
- Containerizacao e deploy de producao.
