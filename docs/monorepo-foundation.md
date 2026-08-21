# Notas da Fundacao do Monorepo

Esta etapa mantem o backend NestJS existente em `apps/api`, preserva a landing
page atual em `apps/web` e cria a fundacao minima do monorepo.

## Preservado

- Regras de negocio do backend NestJS.
- Schema e migrations do Prisma.
- Testes existentes, incluindo falhas preexistentes quando houver.
- Landing page atual em `apps/web`.
- Gerenciador de pacotes npm.
- Localizacao dos workflows do GitHub Actions na raiz.

## Nao Implementado

- Migracao do frontend administrativo a partir de `rtsm_dashboard`.
- Separacao definitiva dos frontends alem do workspace atual da landing.
- Servicos Go ou Python.
- Componentes de UI compartilhados.
- Contratos de API.
- Dockerfile ou runtime Compose.
- Pagamentos, IA ou alteracoes em banco de producao.
