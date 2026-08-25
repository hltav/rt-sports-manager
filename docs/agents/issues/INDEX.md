# Agent issue specs

Este diretório contém o contrato operacional versionado para execução autônoma das issues do Linear.

## Regra de uso

- O Linear continua sendo a fonte de verdade do objetivo de produto e do status.
- Esta pasta é a fonte de verdade operacional para agentes.
- `execution-ready`: Scout pode mapear e Implementer pode executar após validar dependências.
- `blocked`: Scout pode atualizar o mapa, mas Implementer não executa enquanto o bloqueio persistir.
- `needs-refinement`: agente pode somente investigar/refinar e deve parar antes de código.
- Nenhuma spec autoriza push, merge, deploy, alteração de secrets ou expansão de escopo.
- Sempre obedecer `AGENTS.md` da raiz e o `AGENTS.md` mais específico do diretório afetado.

## Specs criadas

| Issue | Estado operacional | Área |
| --- | --- | --- |
| RTS-62 | execution-ready | Go / Contracts |
| RTS-69 | execution-ready | Shared / Frontend |
| RTS-70 | blocked | Infra |
| RTS-80 | orchestration-only | MVP epic |
| RTS-81 | execution-ready | Domain / Backend |
| RTS-82 | blocked-by-RTS-81 | Contracts |
| RTS-83 | blocked-by-RTS-81 | Backend / Bankroll |
| RTS-84 | blocked-by-RTS-82 | Backend / Ingestion |
| RTS-85 | blocked-by-RTS-82/84 | Processing |
| RTS-86 | blocked-by-RTS-67/82/84/85 | Frontend |
| RTS-87 | blocked-by-RTS-81/83 | Backend |
| RTS-88 | blocked-by-MVP-chain | QA |
| RTS-42 | execution-ready | Frontend / Security |
| RTS-43 | execution-ready-after-RTS-67 | Frontend / Bankroll |
| RTS-44 | execution-ready-after-RTS-67 | Frontend / Bankroll |

## Pendências que exigem refinement antes de execução autônoma

Os cards abaixo continuam válidos no Linear, mas não devem receber implementação automática apenas com a descrição atual. O Scout pode gerar uma spec refinada e aguardar revisão humana antes do Implementer:

- RTS-14, RTS-17, RTS-18, RTS-19, RTS-22, RTS-23, RTS-24, RTS-33, RTS-34, RTS-35, RTS-36, RTS-37, RTS-40, RTS-45, RTS-47, RTS-48, RTS-49, RTS-52, RTS-53, RTS-54, RTS-55, RTS-56, RTS-57, RTS-58, RTS-61, RTS-63, RTS-64, RTS-79.
- Cards Future, Duplicate, Done ou administrativos antigos não devem ser executados automaticamente sem nova triagem.

## Fluxo padrão

1. Verificar status e relações da issue no Linear.
2. Ler esta spec e os `AGENTS.md` aplicáveis.
3. Scout inspeciona o estado real do repositório e produz `docs/plans/<ISSUE>-implementation-map.md`.
4. Implementer executa somente se a spec estiver `execution-ready` e os bloqueios estiverem resolvidos.
5. Rodar validações do stack afetado.
6. Deixar diff para revisão humana.
7. Commit/push/PR somente quando explicitamente autorizado.
