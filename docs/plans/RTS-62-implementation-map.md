# RTS-62 — Mapa de implementação do processing-go e contrato gRPC

## Contexto do Scout

- Branch inspecionada: `hudsonlimatavares/rts-62-go-criar-servico-de-processamento-e-contrato-grpc`.
- Commit inspecionado: `b3e9787ca86c8ba774365e170d4f0213cb1867e0`.
- Working tree inicial: limpo.
- Linear: issue `RTS-62` encontrada com status `Ready`, prioridade `High` e escopo compatível com a spec local.
- AGENTS aplicáveis: somente `AGENTS.md` da raiz. Não há `AGENTS.md` sob `services/`, `packages/` ou `infra/`.
- Alteração permitida pelo Scout: criação deste arquivo.

## Objetivo interpretado

Criar o primeiro serviço Go do monorepo em `services/processing-go`, definir o
primeiro contrato Protobuf em `packages/contracts/protobuf` e deixar stubs,
testes, build, healthcheck/RPC mínimo e execução local documentados, preservando
o NestJS como API externa, orquestrador e dono das regras de negócio existentes.

## Critérios de aceite interpretados

- `services/processing-go` deixa de ser placeholder e passa a ter módulo Go
  executável e testável de forma independente.
- `packages/contracts/protobuf` contém contrato versionado para um serviço de
  processamento, sem depender de contrato de negócio ainda indefinido.
- Stubs Go são gerados de forma reproduzível por comando versionado no repo.
- Compatibilidade Node/NestJS é validada sem alterar a API REST pública.
- Servidor Go inicia, responde a healthcheck e a um RPC mínimo determinístico.
- Deadlines, cancelamento por contexto, erros gRPC e shutdown gracioso básicos
  são cobertos por implementação e testes.
- Nenhuma regra de autenticação, usuários, banca, apostas ou integração externa é
  movida para Go.

## Estado atual relevante

- `services/processing-go/README.md` informa que o serviço é apenas planejado; não
  há `go.mod`, código Go, Dockerfile ou testes.
- `packages/contracts/protobuf/README.md` informa que não há schema Protobuf.
- Não existem arquivos `.proto`, `buf.yaml` ou `buf.gen.yaml` no repositório.
- Não existe Docker Compose atual; `infra/compose/README.md` é placeholder.
- Versão Go local confirmada: `go1.26.2 linux/amd64`.
- `protoc` e `buf` não estão instalados no ambiente local.
- `@grpc/grpc-js` e `@grpc/proto-loader` aparecem apenas no lockfile como
  transitivos; não são dependências diretas do workspace raiz.
- Scripts npm da raiz existem para API e frontends, mas não há scripts Go ou
  protobuf.

## Estado alvo

- `packages/contracts/protobuf/processing/v1/processing.proto` define:
  - pacote protobuf versionado `rtsports.processing.v1`;
  - serviço `ProcessingService`;
  - RPC `Check`;
  - RPC determinístico `NormalizeText`;
  - mensagens pequenas, neutras e sem regra de negócio do produto.
- `services/processing-go` contém:
  - `go.mod` e `go.sum`;
  - comando `cmd/processing-go`;
  - pacote interno do servidor gRPC;
  - stubs Go gerados em `gen/go`;
  - teste unitário do RPC determinístico;
  - teste de integração em memória do servidor gRPC;
  - documentação de build, geração, run, smoke e variáveis locais.
- `packages/contracts/protobuf/node` contém manifesto e teste de compatibilidade
  Node por carregamento dinâmico do contrato `.proto`, sem acoplar NestJS.
- `infra/compose/processing-go.compose.yml` descreve execução local do serviço,
  sem secrets e sem dependências remotas.

## Inventário de arquivos envolvidos

| Caminho | Responsabilidade | Classificação | Decisão |
| --- | --- | --- | --- |
| `services/processing-go` | Serviço Go de processamento | `shared` | Implementar estrutura mínima |
| `packages/contracts/protobuf` | Contratos gRPC/Protobuf | `shared` | Adicionar contrato versionado e teste Node |
| `infra/compose` | Compose local futuro | `temporary` | Adicionar compose local do serviço, sem deploy |
| `apps/api` | API externa NestJS | `obsolete` para esta issue | Não alterar |
| `apps/web`, `apps/web_admin` | Frontends | `obsolete` para esta issue | Não alterar |

## Dependências e contratos

- Go:
  - `google.golang.org/grpc`;
  - `google.golang.org/protobuf`;
  - `github.com/fullstorydev/grpcurl` como ferramenta de geração e smoke;
  - `github.com/bufbuild/protocompile` para parser Node-free no teste de
    compatibilidade do contrato, se necessário no módulo Go.
- Node:
  - Preferir teste simples que valida existência e conteúdo do `.proto` sem
    adicionar dependência de produção.
  - Se for indispensável validar carregamento dinâmico real, adicionar somente
    dependências de desenvolvimento no pacote de contratos.
- Contrato:
  - O RPC mínimo deve ser propositalmente genérico. Qualquer contrato ligado a
    banca, apostas, odds, usuários, auth, fixtures ou providers fica fora do
    escopo.

## Riscos e lacunas

- A ausência de `protoc`/`buf` local impede depender dessas ferramentas do
  sistema. A geração deve ser feita por ferramenta versionada no módulo Go ou
  ficar documentada como limitação se o download de dependências estiver
  indisponível.
- A integração Node pode ser validada no nível de contrato `.proto` sem cliente
  NestJS real, porque alterar `apps/api` ou criar integração runtime no NestJS
  ampliaria o escopo.
- Compose local pode ser criado, mas não deve implicar deploy, secrets ou
  infraestrutura remota.

## Sequência de lotes

1. Criar contrato Protobuf versionado e README de contratos.
2. Criar módulo Go, stubs reproduzíveis e comando `go generate`.
3. Implementar servidor gRPC com configuração local, deadlines internos,
   cancelamento, erros e shutdown gracioso.
4. Adicionar testes Go unitários e de integração.
5. Adicionar compatibilidade Node no pacote de contratos sem tocar no NestJS.
6. Adicionar Compose local e documentação de build/run.
7. Rodar validações mínimas e revisar o diff.

## Comandos reais de validação

- `go generate ./...` em `services/processing-go`.
- `go test ./...` em `services/processing-go`.
- `go build ./...` em `services/processing-go`.
- Comando Node de compatibilidade a ser definido em `packages/contracts/protobuf`
  e executado via npm se o package local for criado.
- Smoke local do healthcheck/RPC mínimo com servidor efêmero quando o ambiente
  permitir.
- `git diff --check`.
- `git diff --stat`.
- `git status --short --branch`.

## Fora do escopo

- Migrar regras de negócio do NestJS.
- Alterar endpoints REST públicos, RBAC, cookies, CORS, Prisma ou migrations.
- Implementar contratos de banca, apostas, odds, usuários ou provider externo.
- Analytics/Python.
- Cache Valkey além do que já existir.
- Deploy, secrets, push, merge ou alteração de branch principal.

## Condições de parada do Implementer

- Necessidade de escolher contrato de negócio ainda não definido.
- Necessidade de alterar endpoint REST público ou comportamento da API NestJS.
- Necessidade de introduzir infraestrutura remota, credenciais ou secrets.
- Necessidade de adicionar dependência de produção fora do escopo aprovado.
