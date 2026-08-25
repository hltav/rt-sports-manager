# RTS-69 — Extrair UI, cliente de API e contratos compartilhados

Status operacional: `execution-ready`

## Objetivo

Extrair para `packages/*` somente elementos comprovadamente reutilizáveis entre `apps/web` e `apps/web_admin`, sem misturar regras específicas de usuário e administração.

## Escopo autorizado

- Inventariar duplicações reais entre os dois frontends.
- Extrair tema/tokens realmente compartilhados para `packages/ui`.
- Extrair cliente HTTP genérico para `packages/api-client` somente se não carregar política específica de app.
- Extrair tipos/contratos reutilizáveis para `packages/contracts`.
- Centralizar config compartilhável quando independente de app.
- Ajustar imports e workspace scripts necessários.

## Fora do escopo

- Redesign.
- Alterar RBAC, cookies, CORS ou sessão.
- Reescrever contratos da API.
- Mover componentes usados por apenas um app.
- Criar abstrações sem pelo menos dois consumidores reais.

## Scout obrigatório

Comparar `apps/web` e `apps/web_admin` após RTS-66/67, produzir matriz `origem -> candidato -> consumidores -> destino` e classificar cada candidato como `shared`, `app-specific` ou `needs-decision`.

## Validação mínima

- build/typecheck independente de `apps/web` e `apps/web_admin`;
- ausência de imports cruzados entre apps;
- workspace instala pelo lockfile atual;
- `git diff --check`.

## Condição de parada

Parar se a extração exigir mudança funcional, contrato público, dependência estrutural nova ou acoplamento entre apps.
