# RTS-70 — Mapa de implementação

## Contexto do Scout

- Branch inspecionada: `hudsonlimatavares/rts-70-infra-containerizar-e-publicar-web-e-admin-separadamente`.
- Commit inspecionado: `77a19f29752c9df5cfd0dcf1e8ea2ae6a3957c93`.
- Working tree inicial: `docs/agents/issues/RTS-70.md` já estava modificado e agora marca a issue como `execution-ready`; tratar como alteração preexistente do usuário.
- RTS-66 e RTS-67 informadas como concluídas; o estado real confirma `apps/web` e `apps/web_admin` como workspaces separados.
- Alteração feita pelo Scout: criação deste mapa.

## Objetivo interpretado

Containerizar `apps/web` e `apps/web_admin` como serviços Next.js independentes,
com imagens, processos, healthchecks, portas e configuração local separados,
integrados ao Compose de desenvolvimento existente, sem deploy remoto, DNS,
secrets reais, push ou merge.

## Critérios de aceite interpretados

- `apps/web` possui Dockerfile próprio e imagem independente.
- `apps/web_admin` possui Dockerfile próprio e imagem independente.
- Cada imagem usa build multi-stage, runtime determinístico e usuário não-root quando compatível.
- Next standalone é usado se o build real suportar a configuração.
- `.dockerignore` impede envio de `.env`, `.git`, caches, builds e artefatos desnecessários ao contexto.
- Compose local reconhece `web` e `web_admin`, com portas, variáveis, healthchecks e limites de recursos.
- Healthchecks HTTP verificam resposta real de cada processo.
- Nenhum reverse proxy é inventado; se não existir no repo, documentar acesso por portas locais.
- Builds, typechecks, docker builds, `docker compose config`, subida local, healthchecks, smoke HTTP e `git diff --check` são executados quando o ambiente permitir.

## Estado atual relevante

### Monorepo e package manager

- O repositório usa npm workspaces na raiz com `package-lock.json` canônico.
- Workspaces incluem `apps/*` e `packages/*`.
- Scripts raiz relevantes:
  - `npm run web:build`
  - `npm run web:typecheck`
  - `npm run web:start`
  - `npm run web-admin:build`
  - `npm run web-admin:typecheck`
  - `npm run web-admin:start`
- Não há scripts de lint para `apps/web` ou `apps/web_admin` em `package.json`; lint de frontend não é aplicável até existir comando real.

### apps/web

- Workspace: `@rt-sports-manager/web`.
- Next.js App Router com `next.config.mjs`.
- Scripts locais: `dev`, `build`, `start`, `typecheck`.
- `start` atual executa `next start` sem porta explícita; o Dockerfile deve usar o servidor standalone diretamente e definir `PORT=3000`.
- Única variável de frontend detectada: `NEXT_PUBLIC_API_URL`, consumida em `apps/web/lib/api/client.ts`.
- Não existe diretório `public`.
- Não há Dockerfile nem `.dockerignore` específicos.

### apps/web_admin

- Workspace: `@rt-sports-manager/web-admin`.
- Next.js App Router com `next.config.mjs`.
- Scripts locais: `dev`, `build`, `start`, `typecheck`.
- `dev` e `start` usam porta `3002`; o Dockerfile deve usar o servidor standalone diretamente e definir `PORT=3000` internamente para manter imagens padronizadas.
- Única variável de frontend detectada: `NEXT_PUBLIC_API_URL`, consumida em `apps/web_admin/lib/api/client.ts`.
- Não existe diretório `public`.
- Não há Dockerfile nem `.dockerignore` específicos.

### Docker, Compose e reverse proxy

- Dockerfile existente apenas para `services/processing-go`.
- Compose existente apenas em `infra/compose/processing-go.compose.yml`.
- Não há reverse proxy atual no monorepo.
- Não há Dockerfile para API neste escopo.
- Documentação atual de `infra/docker` ainda diz que nenhum Dockerfile foi criado; deve ser atualizada no limite da RTS-70.

### Networks, API compartilhada e portas

- Compose atual não define networks explicitamente; usa network default do projeto.
- Como a API não está containerizada no Compose atual, `NEXT_PUBLIC_API_URL` deve ser configurável.
- Valor local seguro para browser host: `http://localhost:3000` ou porta real da API quando executada fora do Compose. Não hardcodar domínio de produção.
- Portas locais recomendadas:
  - `web`: host `3001`, container `3000`.
  - `web_admin`: host `3002`, container `3000`.

## Estado alvo

```text
infra/compose/frontends.compose.yml
        |
        +-- web        -> apps/web/Dockerfile        -> @rt-sports-manager/web
        +-- web_admin  -> apps/web_admin/Dockerfile  -> @rt-sports-manager/web-admin
```

Cada serviço terá build independente a partir do contexto da raiz para usar o
lockfile do workspace, mas copiará para runtime somente artefatos standalone,
assets estáticos e metadados necessários do workspace correspondente.

## Inventário e classificação

| Item | Responsabilidade | Classificação | Destino/decisão |
| --- | --- | --- | --- |
| `apps/web/Dockerfile` | Build/runtime da aplicação de usuário | `web` | Criar |
| `apps/web_admin/Dockerfile` | Build/runtime do painel administrativo | `admin` | Criar |
| `.dockerignore` | Reduzir contexto e bloquear secrets/artefatos | `shared` | Criar na raiz para builds com contexto raiz |
| `apps/web/next.config.mjs` | Configuração Next do web | `web` | Ajustar para `output: 'standalone'` |
| `apps/web_admin/next.config.mjs` | Configuração Next do admin | `admin` | Ajustar para `output: 'standalone'` |
| `infra/compose/frontends.compose.yml` | Compose local dos dois frontends | `shared` | Criar |
| `infra/compose/README.md` | Instruções Compose locais | `shared` | Atualizar |
| `infra/docker/README.md` | Instruções Docker dos frontends | `shared` | Atualizar |
| `docs/DEVELOPMENT.md` | Comandos locais documentados | `shared` | Atualizar somente seção frontend/infra se necessário |
| Reverse proxy | Roteamento local por host | `needs-decision` | Fora da implementação porque não existe padrão atual |

## Contratos e variáveis consumidos

- `NEXT_PUBLIC_API_URL`: URL pública da API para chamadas feitas no browser.
- Nenhum secret deve ser usado como build arg ou variável pública.
- Não alterar CORS, cookies, RBAC, endpoints, Prisma ou migrations.

## Sequência de lotes

1. Adicionar `output: 'standalone'` aos dois `next.config.mjs`.
2. Criar `.dockerignore` na raiz.
3. Criar Dockerfile multi-stage de `apps/web`.
4. Criar Dockerfile multi-stage de `apps/web_admin`.
5. Criar `infra/compose/frontends.compose.yml` com serviços, healthchecks, portas, env pública e limites.
6. Atualizar documentação de Docker/Compose/desenvolvimento local.
7. Executar validações de Node: build/typecheck dos dois apps.
8. Executar validações Docker/Compose: docker build, compose config, up local, healthchecks e smoke HTTP.
9. Revisar secrets/contexto e executar `git diff --check`.

## Comandos reais de validação

- `npm run web:typecheck`
- `npm run web:build`
- `npm run web-admin:typecheck`
- `npm run web-admin:build`
- `docker build -f apps/web/Dockerfile -t rt-sports-web:local .`
- `docker build -f apps/web_admin/Dockerfile -t rt-sports-web-admin:local .`
- `docker compose -f infra/compose/frontends.compose.yml config`
- `docker compose -f infra/compose/frontends.compose.yml up --build -d web web_admin`
- `docker compose -f infra/compose/frontends.compose.yml ps`
- `curl -fsS http://localhost:3001/`
- `curl -fsS http://localhost:3002/login`
- `docker compose -f infra/compose/frontends.compose.yml down`
- `git diff --check`

## Riscos e lacunas

- A API não possui Compose/Dockerfile neste escopo; comunicação real com a API só pode ser validada por configuração de URL, não por fluxo autenticado completo, salvo se a API local já estiver em execução fora do Compose.
- `NEXT_PUBLIC_API_URL` é incorporado ao bundle client do Next durante build; documentar uso de valores locais sem secrets.
- Compose `deploy.resources` pode ser ignorado por alguns runtimes fora de Swarm; incluir também `mem_limit` e `cpus` para Compose local quando suportado.
- O repo não tem reverse proxy local; criar um seria serviço novo sem padrão atual e fica fora do escopo.
- Não há lint de frontend configurado; registrar como não aplicável, sem inventar comando.

## Fora do escopo

- Deploy remoto, DNS, domínio, certificados de produção ou VPS.
- Secrets reais, `.env` real ou alteração de credenciais.
- Dockerização da API.
- Mudança de backend, CORS, cookies, RBAC, Prisma ou migrations.
- Reverse proxy novo.
- Alteração funcional ou visual dos frontends.
- Push, merge, commit ou PR.

## Condições de parada do Implementer

Parar apenas se a execução exigir secret real, mudança significativa de backend,
alteração de autenticação/RBAC/cookies/CORS, decisão de domínio/DNS, conflito
estrutural entre `apps/web` e `apps/web_admin`, ou mudança arquitetural ampla não
autorizada. Não parar por ausência de Dockerfiles, necessidade de standalone,
healthcheck, Compose, `.dockerignore` ou documentação.
