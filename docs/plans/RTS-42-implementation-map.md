# RTS-42 — implementation map

## Objetivo e criterios de aceite

Implementar uma Content Security Policy para `apps/web`, compativel com os
assets e integracoes realmente usadas pelo frontend do usuario.

Aceite interpretado:

- CSP aplicada pelo mecanismo de headers do Next.js.
- Politica sem wildcard generico para scripts, estilos, imagens, fontes, API ou
  frames.
- Diferencas entre desenvolvimento e producao documentadas e codificadas.
- Fluxos existentes preservados: navegacao publica, autenticacao, dashboard,
  bankrolls, eventos, perfil e upload/exibicao de avatar.
- Validacoes reais do repositorio executadas quando configuradas.

## Estado atual relevante

- `apps/web` e uma aplicacao Next.js 15 com App Router.
- `apps/web/next.config.mjs` define somente `devIndicators: false` e
  `output: 'standalone'`.
- Nao ha CSP, `headers()` ou middleware de seguranca configurados para
  `apps/web`.
- `apps/web/package.json` possui scripts reais: `dev`, `build`, `start` e
  `typecheck`.
- Nao ha script de lint ou test configurado em `apps/web/package.json`.
- Existe um teste TypeScript isolado em
  `apps/web/components/bankrolls/bankrollEditing.test.ts`, mas sem runner
  configurado para o workspace web.

## Inventario de origens e recursos usados

### Scripts

- Next.js/runtime React da propria aplicacao: origem `'self'`.
- Nao foram encontrados `<Script>`, scripts externos, `dangerouslySetInnerHTML`,
  iframes ou criacao dinamica de scripts em `apps/web`.
- Next.js App Router emite scripts inline do runtime/RSC quando a aplicacao nao
  esta configurada com nonce; por compatibilidade, `script-src` precisa manter
  `'unsafe-inline'` sem liberar hosts externos.
- Desenvolvimento Next.js precisa de relaxamento para HMR/React refresh.

### Styles

- CSS local em `apps/web/app/globals.css`: origem `'self'`.
- MUI/Emotion gera estilos em runtime no cliente: requer `style-src 'unsafe-inline'`.
- Nao ha `@import` de CSS externo.

### Fonts

- Pilha de fontes do sistema com `Inter` apenas como nome preferencial local.
- Nao ha `next/font`, Google Fonts, `@font-face` ou arquivos em `public`.
- Politica alvo: `font-src 'self'`.

### Images

- Nao ha `next/image`, assets em `apps/web/public` ou imagens externas estaticas.
- `ProfilePage` exibe avatar com URL retornada por `/users-avatar`.
- Como o backend pode retornar URL absoluta do mesmo host da API, `img-src` deve
  permitir `'self'`, `data:`, `blob:` e, quando `NEXT_PUBLIC_API_URL` for uma URL
  HTTP(S), a origem exata dessa variavel.
- `data:` preserva placeholders/inline images usados por componentes de UI ou
  pelo navegador; `blob:` cobre previews/object URLs futuros do fluxo de upload
  sem liberar hosts externos.

### APIs / connect

- Cliente central: `apps/web/lib/api/client.ts`.
- Base de API: `NEXT_PUBLIC_API_URL` sem barra final, ou caminho relativo quando
  ausente.
- Endpoints consumidos: `/auth/*`, `/users/*`, `/users-avatar`,
  `/client-data/*`, `/bankrolls/*`, `/bets/*`, `/matches`.
- `connect-src` deve permitir `'self'` e a origem exata de
  `NEXT_PUBLIC_API_URL`, quando configurada como HTTP(S).
- Desenvolvimento precisa permitir WebSocket do proprio host para HMR
  (`ws://localhost:*`, `ws://127.0.0.1:*` e equivalentes HTTPS quando aplicavel).

### Frames, workers, media, objects e manifest

- Nao foram encontrados iframes, embeds, workers, audio/video ou manifest.
- Politica alvo:
  - `frame-src 'none'`
  - `frame-ancestors 'none'`
  - `object-src 'none'`
  - `worker-src 'self' blob:`
  - `media-src 'self'`
  - `manifest-src 'self'`

## Estado alvo

- `apps/web/next.config.mjs` deve expor `headers()` com
  `Content-Security-Policy` para todas as rotas.
- A CSP deve ser montada por funcoes pequenas no proprio config, para permitir
  teste unitario sem iniciar Next.
- Origens derivadas de `NEXT_PUBLIC_API_URL` devem ser normalizadas para origin
  exata e ignoradas quando a variavel estiver ausente, relativa ou invalida.
- Desenvolvimento (`NODE_ENV !== 'production'`) deve adicionar somente os
  relaxamentos necessarios para Next dev/HMR:
  - `script-src 'unsafe-eval'`
  - `connect-src` com WebSocket local
  - manter `style-src 'unsafe-inline'` por MUI/Emotion
- Producao deve manter `script-src 'unsafe-inline'` pelo runtime inline do Next
  sem nonce, mas sem `unsafe-eval` e sem hosts de script externos.
- Producao nao deve permitir `unsafe-eval`.

## Inventario de arquivos envolvidos

- `apps/web/next.config.mjs` (`web`): destino da CSP por header Next.js.
- `apps/web/next-config-security.test.mjs` (`web`, `temporary` como teste local
  de configuracao): teste unitario da montagem da politica, se implementado.
- `docs/agents/issues/RTS-42.md` (`shared` documentacao operacional): ja existe.
- `docs/plans/RTS-42-implementation-map.md` (`shared` documentacao operacional):
  este mapa.

Nao ha migracao origem -> destino nesta issue.

## Dependencias e contratos consumidos

- Next.js `headers()` no `next.config.mjs`.
- Variavel publica existente `NEXT_PUBLIC_API_URL`.
- Contrato atual do cliente HTTP central em `apps/web/lib/api/client.ts`.
- Sem novas dependencias.

## Riscos e lacunas

- `script-src 'unsafe-inline'` permanece em producao por compatibilidade com o
  runtime inline do Next sem nonce. Reduzir isso exige uma abordagem com nonce
  ou hash, fora deste lote por envolver arquitetura de renderizacao/middleware.
- URLs de avatar hospedadas fora da origem da API nao aparecem no codigo atual.
  Se producao usar CDN externa para avatar, essa origem precisa ser declarada em
  variavel/configuracao antes de liberar no CSP.
- `style-src 'unsafe-inline'` e necessario pelo uso atual de MUI/Emotion sem
  nonce/cache customizado.

## Lotes pequenos e verificaveis

1. Atualizar `apps/web/next.config.mjs` com builder de CSP, normalizacao de
   origem da API e header global.
2. Adicionar teste unitario de configuracao com `node:test`, sem nova
   dependencia, cobrindo producao, desenvolvimento e origem da API.
3. Executar validacoes reais configuradas: `npm run web:typecheck`,
   `npm run web:build`, teste unitario via `node --test` se adicionado e
   `git diff --check`. Lint fica como nao configurado para `apps/web`.
4. Revisar diff e documentar riscos restantes.

## Comandos reais de validacao encontrados

- `npm run web:typecheck`
- `npm run web:build`
- `node --test apps/web/next-config-security.test.mjs` se o teste for criado
- `git diff --check`

Nao ha script real de lint ou test em `apps/web/package.json`.

## Fora do escopo

- Backend, CORS, RBAC, cookies, sessoes e autenticacao.
- Banco, Prisma e migrations.
- Deploy, DNS, certificados e infraestrutura.
- `apps/web_admin`.
- Redesign, refatoracao visual ou mudanca funcional.
- Adicionar/atualizar dependencias.

## Condicoes de parada do Implementer

- Necessidade comprovada de liberar wildcard generico para preservar fluxo real.
- Necessidade de permitir origem externa nao inferivel do codigo ou de variavel
  existente.
- Necessidade de alterar backend, CORS, cookies, sessao, RBAC ou deploy.
- Validacao demonstrar que alguma origem externa real, nao presente no codigo ou
  em `NEXT_PUBLIC_API_URL`, e indispensavel para preservar fluxo existente.
