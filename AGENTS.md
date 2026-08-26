# AGENTS.md — RT Sports Manager

## Finalidade

Este arquivo define as regras globais para qualquer agente que trabalhe neste
monorepo. Instruções mais específicas podem existir em subdiretórios, mas não
anulam as regras globais de segurança, preservação do backend e validação.

## Estrutura do repositório

- `apps/api`: backend NestJS existente. Deve continuar executável isoladamente.
- `apps/web`: aplicação Next.js destinada aos usuários e destino da migração da
  área de usuário do frontend legado.
- `apps/web_admin`: aplicação Next.js administrativa independente. Pode ser criada
  ou modificada somente quando a tarefa autorizar trabalho administrativo.
- `services/processing-go`: serviço Go planejado, ainda não implementado.
- `services/analytics-python`: serviço Python planejado, ainda não implementado.
- `packages/*`: pacotes compartilhados. Somente código comprovadamente
  reutilizável pode ser movido para esse diretório.
- `infra/*`: ativos futuros de infraestrutura.
- `.github/workflows`: workflows do GitHub Actions permanecem na raiz.

## Comandos atuais

- Instalação: `npm ci`
- Prisma: `npm run api:prisma:generate`
- Build da API: `npm run api:build`
- Typecheck da API: `npm run api:typecheck`
- Vitest da API: `npm run api:vitest`
- Jest da API: `npm run api:jest`
- Lint da API: `npm run api:lint`
- Desenvolvimento da API: `npm run api:start:dev`

Os comandos do frontend devem ser descobertos no código legado e validados
antes de serem adicionados aos scripts da raiz. Não invente comandos.

## Regras do backend

- Preserve o comportamento atual do backend NestJS.
- Não reescreva regras de negócio, controllers, services, DTOs ou schema Prisma
  sem autorização explícita.
- Não edite migrations existentes.
- Mantenha `apps/api` executável, testável e publicável independentemente dos
  frontends.
- Trabalho de migração do frontend não autoriza alterações de comportamento na
  API.
- Se o frontend legado depender de um contrato inexistente, documente a lacuna;
  não improvise uma alteração no backend.

## Regras da migração do frontend

- Trate o repositório legado como fonte de migração somente leitura.
- Não edite, formate, renomeie, mova ou exclua arquivos no repositório legado.
- Não copie diretórios inteiros cegamente.
- Antes de copiar qualquer arquivo, identifique sua responsabilidade, suas
  dependências, seu destino e se ele ainda é utilizado.
- Classifique os itens como `web`, `admin`, `shared`, `temporary`, `obsolete` ou
  `needs-decision`.
- `apps/web` deve conter somente funcionalidades destinadas ao usuário.
- `apps/web_admin` deve conter somente funcionalidades administrativas.
- Não inclua páginas, regras ou dependências exclusivamente administrativas no
  bundle de `apps/web`.
- Não considere algo compartilhável apenas porque existe em mais de um arquivo.
- Mova código para `packages/*` somente quando ele for independente das rotas e
  das regras específicas de cada aplicação.
- Não mova regra de negócio para pacotes de UI.
- Preserve o comportamento funcional e visual existente durante a migração;
  redesign não faz parte da migração.
- Não altere RBAC, cookies, CORS, sessões ou autenticação sem autorização
  explícita da issue de segurança correspondente.
- Autorização administrativa deve continuar validada no backend; ocultar UI não
  constitui controle de acesso.
- Não copie `.env`, secrets, tokens, builds, caches, logs, `node_modules` ou
  artefatos gerados.
- Não atualize dependências durante a migração, salvo quando indispensável e
  autorizado após justificativa documentada.
- Mantenha npm como gerenciador de pacotes.

## Regras gerais de alteração

- Inspecione primeiro e implemente depois de apresentar o plano.
- Faça alterações em lotes pequenos, verificáveis e reversíveis.
- Não misture a RTS-65 com implementação de Go, Python, pagamentos ou IA.
- Não crie funcionalidades novas durante uma migração estrutural.
- Preserve mudanças preexistentes do usuário e não reverta alterações fora do
  escopo.
- Não use comandos destrutivos contra repositórios, workspaces ou bancos.
- Não faça commit, push, merge ou abertura de PR sem autorização explícita.
- Não adicione secrets nem arquivos `.env` ao Git.
- Informe antes de adicionar dependência de produção.

## Autonomia operacional dentro do escopo

Quando uma issue, lote, tarefa ou prompt definir claramente o escopo permitido,
o agente deve trabalhar de forma autônoma dentro desse limite e não deve
interromper a execução apenas para solicitar confirmação de uma ação operacional
já necessária à implementação ou validação.

O plano inicial é informativo. Depois de apresentá-lo, o agente pode continuar a
execução sem aguardar nova aprovação humana, desde que não amplie o escopo.

### Ações autorizadas sem nova confirmação

Dentro do escopo já aprovado, o agente pode:

- ler, criar, editar, mover e remover arquivos pertencentes ao diretório ou módulo
  explicitamente autorizado pela tarefa;
- executar comandos de leitura, busca, inspeção e diagnóstico;
- executar scripts npm existentes necessários à implementação e validação;
- executar `npm ci` quando necessário para restaurar as dependências descritas no
  lockfile atual;
- executar `npm install` quando a própria tarefa já autorizar de forma explícita a
  dependência a ser adicionada ou quando a instalação não alterar o conjunto de
  dependências declarado;
- executar `npm run dev`, `npm run start`, `npm run build`, `npm run typecheck`,
  `npm run lint`, `npm run test` e scripts equivalentes existentes no projeto;
- executar `npx` para ferramentas que já façam parte das dependências do projeto
  ou que tenham sido explicitamente autorizadas pela tarefa;
- executar comandos Go de implementação e validação necessários ao escopo, sem
  nova confirmação humana, incluindo `go test`, `go test ./...`, testes focados,
  `go test -race`, `go build`, `go build ./...`, `go generate`, `go generate ./...`,
  `go vet`, `go vet ./...`, `go list`, `go env`, `go version`, `go run`,
  `go mod tidy`, `go mod download`, `go mod verify` e comandos equivalentes que
  apenas materializem, compilem, executem ou validem o código autorizado;
- permitir downloads de módulos Go declarados em `go.mod`/`go.sum` quando forem
  necessários para build, geração ou testes. Isso não autoriza adicionar ou
  atualizar dependências de produção fora do escopo da issue;
- quando o cache padrão do Go não for gravável no sandbox, usar automaticamente
  caches efêmeros graváveis, preferencialmente `GOCACHE=/tmp/go-build` e
  `GOMODCACHE=/tmp/go-mod`, sem solicitar autorização humana apenas por essa
  alteração operacional;
- iniciar e encerrar servidores locais, processos efêmeros, watchers e serviços
  temporários necessários para smoke tests ou validação;
- executar testes unitários, integração, e2e, smoke, build, typecheck e lint sem
  `--fix` quando aplicáveis;
- usar sandbox, browser/headless browser ou ambiente temporário de validação
  quando disponível;
- executar comandos Git somente de leitura ou diagnóstico, como `status`, `diff`,
  `log`, `show`, `branch` e equivalentes que não publiquem nem reescrevam
  histórico;
- corrigir erros introduzidos pelas próprias alterações do lote;
- escolher entre alternativas de implementação equivalentes quando nenhuma
  delas alterar contrato, arquitetura ou regra de negócio fora do escopo.

A execução de um comando npm, Go, build, teste, geração, download de módulos já
declarados, typecheck, lint, servidor local ou smoke test não exige autorização
humana adicional apenas por ser um comando de execução ou por precisar de cache
efêmero gravável.

Se o ambiente de execução impuser tecnicamente uma confirmação de sandbox para
acesso à rede ou execução fora de área gravável, isso deve ser tratado como uma
limitação da ferramenta, não como necessidade de nova decisão humana de escopo.
O agente deve preferir uma autorização persistente por prefixo/comando quando a
interface oferecer essa opção e agrupar validações equivalentes para reduzir
interrupções.

### Ações que continuam exigindo autorização explícita

O agente deve parar e pedir aprovação quando a solução exigir:

- ampliar o escopo funcional ou arquitetural definido pela issue/lote;
- alterar outro app, serviço ou módulo que não esteja autorizado pela tarefa;
- alterar contratos de API, endpoints públicos, regras de negócio ou RBAC sem que
  isso faça parte explícita do escopo;
- alterar Prisma schema ou criar/editar migrations sem autorização específica;
- adicionar, remover ou atualizar dependência de produção não prevista no escopo;
- atualizar versões de Node, npm, Next, React, NestJS, Prisma, Go, Python ou outra
  base estrutural;
- executar comando destrutivo ou irreversível contra banco, repositório,
  workspace, arquivos externos ou dados persistentes;
- usar `sudo`, elevar privilégios ou alterar configuração global da máquina;
- alterar ambiente remoto, serviço externo, secrets ou credenciais;
- publicar pacote, realizar deploy ou executar operação de produção;
- executar `git commit`, `git push`, `git merge`, `git rebase`, criar tag, abrir PR
  ou qualquer ação que publique ou reescreva histórico sem autorização explícita;
- realizar refactor arquitetural amplo ou redesign que ultrapasse os critérios de
  aceite definidos.

Quando uma dessas situações surgir, o agente deve explicar objetivamente o
bloqueio, a mudança necessária e o impacto antes de solicitar aprovação.

## Critérios globais de conclusão

### Backend afetado direta ou indiretamente

- A instalação continua funcionando pelo workspace npm da raiz.
- A geração do Prisma Client funciona para `apps/api`.
- Build, typecheck, lint e testes da API são executados e comparados com o
  baseline anterior.

### Go afetado direta ou indiretamente

- `go mod tidy`/`go mod verify` são executados quando aplicáveis e não deixam
  alterações inesperadas de dependências.
- `go generate ./...` é executado quando houver geração versionada no módulo.
- `go test ./...` e `go build ./...` são executados para o módulo Go afetado.
- Smoke tests locais são executados quando a issue exigir serviço/RPC executável.
- Falhas de cache padrão somente leitura devem ser contornadas com cache efêmero
  em `/tmp`, sem interromper o fluxo para pedir decisão humana.

### Frontend afetado

- Todo arquivo migrado possui origem, destino e responsabilidade registrados.
- As responsabilidades de usuário e administração permanecem separadas.
- Cada aplicação afetada executa build, lint e typecheck de forma independente,
  quando esses comandos estiverem configurados.
- Nenhum código administrativo é incluído acidentalmente em `apps/web`.
- Nenhum secret ou `.env` do legado é migrado.
- O diff é revisado antes da conclusão.
- Falhas restantes são classificadas como preexistentes ou introduzidas.

## Formato da entrega do agente

Ao finalizar uma etapa, informe:

1. resumo do que foi encontrado ou alterado;
2. arquivos criados, modificados ou migrados;
3. comandos executados e respectivos resultados;
4. riscos, lacunas e decisões pendentes;
5. escopo que permaneceu intencionalmente fora da etapa;
6. próximo lote recomendado.
