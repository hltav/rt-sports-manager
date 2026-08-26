# RTS-70 — Containerizar e publicar web e admin separadamente

Status operacional: `blocked`

## Objetivo

Containerizar `apps/web` e `apps/web_admin` como serviços independentes, com builds, healthchecks, limites e roteamento separados.

## Bloqueio

Não executar implementação enquanto as dependências de frontend necessárias não estiverem integradas em `develop`. Scout pode atualizar o mapa e preparar a execução.

## Escopo quando desbloqueada

- Dockerfiles multi-stage separados.
- Next standalone quando compatível com a configuração real.
- Healthchecks independentes.
- Limites de CPU/memória documentados e configuráveis.
- Serviços separados no Compose.
- Reverse proxy/rotas coerentes com web e admin.
- Configuração por ambiente sem secrets versionados.

## Fora do escopo

- Deploy de produção sem autorização.
- Alteração de DNS, secrets ou credenciais.
- Redesign ou migração funcional dos frontends.
- Mudanças de RBAC/CORS fora de ajuste explicitamente necessário e autorizado.

## Validação mínima

- build das duas imagens;
- subida local via Compose;
- healthchecks;
- isolamento de portas/processos;
- build/typecheck dos frontends;
- `git diff --check`.

## Condição de parada

Parar antes de qualquer deploy, alteração remota, DNS, secret ou mudança arquitetural não prevista.
