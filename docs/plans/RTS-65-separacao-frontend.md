# RTS-65 — Separar aplicação do usuário e painel administrativo

## Status do documento

- Issue pai: RTS-65
- Dependência concluída: RTS-60
- Estado inicial: aguardando inventário do frontend legado
- Regra de execução: auditar antes de migrar

## Objetivo

Preparar a separação do frontend legado em duas aplicações Next.js
independentes no monorepo:

- `apps/web`: aplicação destinada aos usuários;
- `apps/web_admin`: painel administrativo.

Este plano também identifica candidatos futuros a pacotes compartilhados sem
autorizar extração cega ou antecipada.

## Escopo da RTS-65

- Inventariar rotas, páginas, layouts, componentes, hooks, contexts, providers,
  stores, serviços e configurações do frontend legado.
- Comparar o legado com a estrutura atual do monorepo.
- Classificar responsabilidades como `web`, `admin`, `shared`, `temporary`,
  `obsolete` ou `needs-decision`.
- Registrar origem, dependências e destino proposto.
- Definir limites explícitos entre `apps/web` e `apps/web_admin`.
- Criar a estrutura inicial necessária para builds independentes, após aprovação
  do inventário.
- Preparar uma sequência incremental para RTS-66, RTS-67, RTS-68 e RTS-69.

## Fora do escopo

- Reescrever funcionalidades.
- Redesenhar telas.
- Alterar regras do backend.
- Alterar Prisma ou migrations.
- Alterar RBAC, cookies, sessões, CORS ou autenticação.
- Implementar Go, Python, pagamentos ou IA.
- Atualizar dependências sem necessidade comprovada e autorização.
- Fazer deploy de produção.

## Issues filhas

| Issue  | Responsabilidade                                                      |
| ------ | --------------------------------------------------------------------- |
| RTS-66 | Migrar o painel administrativo para `apps/web_admin`                  |
| RTS-67 | Migrar a área do usuário para `apps/web`                              |
| RTS-68 | Extrair UI, cliente de API, contratos e configurações compartilháveis |
| RTS-69 | Isolar e validar RBAC, cookies, CORS e acesso administrativo          |

## Inventário dos repositórios

Preencher durante a auditoria.

### Monorepo atual

| Item                     | Caminho          | Situação    | Observações        |
| ------------------------ | ---------------- | ----------- | ------------------ |
| Raiz npm workspace       | A preencher      | A preencher |                    |
| API NestJS               | `apps/api`       | Existente   | Preservar baseline |
| Aplicação do usuário     | `apps/web`       | A verificar |                    |
| Aplicação administrativa | `apps/web_admin` | A verificar |                    |
| Pacotes                  | `packages/*`     | A verificar |                    |

### Frontend legado

| Categoria             | Caminho     | Tecnologia/padrão | Observações        |
| --------------------- | ----------- | ----------------- | ------------------ |
| Rotas                 | A preencher | A preencher       |                    |
| Layouts               | A preencher | A preencher       |                    |
| Componentes           | A preencher | A preencher       |                    |
| Estado global         | A preencher | A preencher       |                    |
| Autenticação          | A preencher | A preencher       |                    |
| Cliente de API        | A preencher | A preencher       |                    |
| Variáveis de ambiente | A preencher | A preencher       | Não copiar valores |
| Testes                | A preencher | A preencher       |                    |

## Matriz origem → destino

Adicionar uma linha por item relevante. Não utilizar apenas nomes genéricos de
diretório quando as responsabilidades internas forem diferentes.

| Origem      | Responsabilidade | Dependências | Classificação | Destino proposto | Issue       | Decisão  |
| ----------- | ---------------- | ------------ | ------------- | ---------------- | ----------- | -------- |
| A preencher | A preencher      | A preencher  | A preencher   | A preencher      | A preencher | Pendente |

## Critérios para classificação

### `web`

Usado somente na experiência comum do usuário.

### `admin`

Usado somente em operações administrativas ou privilegiadas.

### `shared`

Independe de rotas, estado e regras específicas de uma aplicação e possui uso
real ou planejado comprovável em mais de uma aplicação.

### `temporary`

Precisa permanecer localmente durante a migração para manter o projeto
executável, mas não representa o destino arquitetural final.

### `obsolete`

Não possui import, rota, uso ou comportamento ativo comprovado.

### `needs-decision`

As evidências disponíveis não permitem classificar com segurança.

## Candidatos a pacotes

Nenhum candidato está automaticamente aprovado para extração.

| Candidato   | Uso em web  | Uso em admin | Acoplamentos | Pacote proposto | Decisão  |
| ----------- | ----------- | ------------ | ------------ | --------------- | -------- |
| A preencher | A preencher | A preencher  | A preencher  | A preencher     | Pendente |

Pacotes possíveis, sujeitos à auditoria:

- `packages/ui`
- `packages/api-client`
- `packages/contracts`
- `packages/config`

## Riscos obrigatórios a verificar

- Código administrativo carregado no bundle do usuário.
- Autorização existente somente no frontend.
- Cookies dependentes de uma única origem.
- CORS incompatível com duas aplicações.
- Cliente HTTP acoplado ao roteamento do legado.
- Stores globais misturando usuário e administração.
- Variáveis públicas contendo informações sensíveis.
- Imports por alias incompatíveis com o workspace.
- Dependências duplicadas ou versões incompatíveis.
- Componentes aparentemente compartilhados com regras de negócio embutidas.

## Lotes de implementação

### Lote 0 — Baseline

- Registrar branch, commit atual e estado do working tree.
- Executar os comandos atuais do monorepo.
- Registrar falhas preexistentes.

### Lote 1 — Fundação da separação

- Criar ou ajustar somente as estruturas aprovadas de `apps/web` e `apps/web_admin`.
- Configurar scripts mínimos de workspace com base nos comandos reais.
- Manter `apps/api` independente.
- Não migrar funcionalidades ainda não aprovadas na matriz.

### Lote 2 — Área do usuário

- Executado pela RTS-67.
- Migrar por fatias verticais verificáveis.

### Lote 3 — Painel administrativo

- Executado pela RTS-66.
- Migrar por fatias verticais verificáveis.

### Lote 4 — Compartilhamento

- Executado pela RTS-68.
- Extrair apenas candidatos confirmados depois de uso real nas duas aplicações.

### Lote 5 — Segurança entre origens

- Executado pela RTS-69.
- Validar RBAC, cookies, CORS, sessão e controles administrativos.

## Critérios de aceite da RTS-65

- Inventário de rotas e responsabilidades concluído.
- Matriz origem → destino revisada.
- Limites de `apps/web` e `apps/web_admin` explícitos.
- Candidatos compartilháveis documentados sem extração prematura.
- Riscos e decisões pendentes registrados.
- Estratégia incremental definida.
- Estrutura inicial aprovada consegue evoluir para builds independentes.
- Backend permanece no baseline ou diferenças são justificadas.
- Nenhum secret ou `.env` foi copiado.

## Resultado das validações

| Comando                       | Antes       | Depois                    | Classificação                       |
| ----------------------------- | ----------- | ------------------------- | ----------------------------------- |
| `npm ci`                      | A preencher | A preencher               | A preencher                         |
| `npm run api:prisma:generate` | A preencher | A preencher               | A preencher                         |
| `npm run api:build`           | A preencher | A preencher               | A preencher                         |
| `npm run api:typecheck`       | A preencher | A preencher               | A preencher                         |
| `npm run api:vitest`          | A preencher | A preencher               | A preencher                         |
| `npm run api:jest`            | A preencher | A preencher               | A preencher                         |
| `npm run api:lint`            | A preencher | A preencher               | A preencher                         |
| Frontend: build               | A descobrir | A preencher               | A preencher                         |
| Frontend: typecheck           | A descobrir | A preencher               | A preencher                         |
| Frontend: lint                | A descobrir | Pendente para lote futuro | Não configurado no `apps/web_admin` |

## Decisões pendentes

| Decisão                                  | Evidência necessária                                            | Responsável | Estado   |
| ---------------------------------------- | --------------------------------------------------------------- | ----------- | -------- |
| Configuração de lint do `apps/web_admin` | Definir padrão compartilhado para frontends Next.js no monorepo | RTS-65      | Pendente |
