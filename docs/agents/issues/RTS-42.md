# RTS-42 — Implementar CSP no frontend

Status operacional: `execution-ready`

## Objetivo

Definir e aplicar Content Security Policy compatível com os assets e integrações realmente utilizados pelos frontends.

## Escopo autorizado

- Inventariar scripts, styles, fonts, images, APIs e frames usados por `apps/web` e, se necessário, `apps/web_admin`.
- Definir diretivas mínimas por ambiente.
- Aplicar CSP pelo mecanismo compatível com Next.js/configuração atual.
- Evitar `unsafe-eval`/`unsafe-inline` salvo necessidade comprovada e documentada.
- Adicionar testes/config checks quando cabíveis.

## Fora do escopo

Alterar CORS/RBAC/cookies, trocar provedores externos ou quebrar funcionalidades para endurecer CSP sem decisão registrada.

## Scout obrigatório

Mapear origens reais e comparar com configuração atual antes de escrever política.

## Validação mínima

Build/typecheck dos frontends afetados, inspeção dos headers, smoke quando ambiente permitir e `git diff --check`.

## Condição de parada

Parar se uma origem necessária não puder ser justificada ou se a política exigir relaxamento amplo de segurança.
