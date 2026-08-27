# RTS-44 — Implementation Map

## Objetivo e aceite interpretados

Entregar em `apps/web` um fluxo funcional para abrir informações de uma banca
existente e editar os campos permitidos sem alterar backend, autenticação, RBAC,
schema Prisma, migrations ou regras financeiras.

Aceite:

- a listagem de bankrolls permite abrir informações de uma banca;
- a UI exibe somente dados presentes no contrato atual;
- o formulário de edição abre preenchido com dados atuais;
- somente metadados seguros da banca são editáveis no frontend desta issue;
- `PATCH /bankrolls/:id` é chamado com payload compatível;
- loading, sucesso e erro são apresentados;
- o estado da interface é atualizado após sucesso sem reload completo;
- erro preserva os dados digitados e não atualiza a UI falsamente;
- validações reais configuradas para `apps/web` passam ou têm falha
  classificada.

## Estado atual relevante

- `apps/web/app/bankrolls/page.tsx` renderiza `BankrollsPage` dentro de
  `UserShell`.
- `apps/web/components/bankrolls/BankrollsPage.tsx` lista bankrolls, cria,
  edita inline e exclui banca. A edição atual expõe `balance`, `unidValue` e
  `initialBalance`, que são campos financeiros/controlados e não devem ser o
  foco da RTS-44.
- `apps/web/components/bankrolls/BankrollDetailPage.tsx` mostra detalhe de uma
  banca por rota `/bankrolls/[bankrollId]`, com fallback pela listagem porque
  `GET /bankrolls/:id/bank` no controller não injeta `userId` via `@Req`.
- `apps/web/lib/api/client.ts` centraliza `fetch` com `credentials: 'include'`,
  JSON automático, refresh em 401 e `ApiError`.
- `apps/web/lib/api/bankrolls.ts` já possui `listBankrolls`, `getBankroll`,
  `createBankroll`, `updateBankroll`, `deleteBankroll` e clientes de histórico,
  operações, metas e stats.
- `apps/web` não tem script de `test` nem `lint` próprio. Os scripts reais são
  `dev`, `build`, `start` e `typecheck`.

## Contrato real da API

Fonte inspecionada:

- `apps/api/src/modules/bankroll/core/controllers/bankrollCore.controller.ts`
- `apps/api/src/modules/bankroll/z.dto/create-bankroll.dto.ts`
- `apps/api/src/modules/bankroll/z.dto/update-bankroll.dto.ts`
- `apps/api/src/modules/bankroll/z.dto/get-bankroll.dto.ts`
- `apps/api/src/modules/bankroll/core/services/update-bankroll.service.ts`
- `apps/api/src/modules/bankroll/core/mapper/bankrollResponse.mapper.ts`
- `apps/api/prisma/schema.prisma`

Endpoints disponíveis:

- `GET /bankrolls`: lista bancas do usuário autenticado.
- `GET /bankrolls/:id/bank`: busca banca por id, mas o controller atual não
  injeta `userId`; o detalhe existente usa fallback pela listagem.
- `POST /bankrolls`: cria banca.
- `PUT /bankrolls/:id`: atualização completa.
- `PATCH /bankrolls/:id`: atualização parcial.
- `DELETE /bankrolls/:id`: fora do escopo da RTS-44, pertence à RTS-43.
- `GET /bankrolls/:id/history`: histórico.

Shape exposto por `GetBankrollDTO`:

- `id`, `userId`, `name`, `balance`, `unidValue`, `bookmaker`,
  `initialBalance`, `totalDeposited`, `totalWithdrawn`, `totalStaked`,
  `totalReturned`, `lastHistory?`, `histories?`.

Campos aceitos por `PatchBankrollDTO`:

- `userId?`, `name?`, `balance?`, `unidValue?`, `initialBalance?`,
  `totalDeposited?`, `totalWithdrawn?`, `totalStaked?`, `totalReturned?`,
  `bookmaker?`, `currency?`, `isActive?`.

Decisão de frontend para RTS-44:

- Editáveis: `name`, `bookmaker`.
- Somente leitura na visualização: `balance`, `unidValue`, `initialBalance`,
  `totalDeposited`, `totalWithdrawn`, `totalStaked`, `totalReturned`,
  timestamps disponíveis no tipo local.
- Justificativa: `balance` e `unidValue` disparam histórico financeiro no
  service; totalizadores e saldo inicial são dados financeiros/derivados. Expor
  esses campos como edição geral criaria ambiguidade funcional e risco de regra
  financeira fora do escopo.

## Estado alvo

- `BankrollsPage` mantém criação existente, mas troca a edição inline da
  listagem por ações explícitas de "Informações" e "Editar".
- A ação de informações abre dialog/drawer com dados disponíveis do item atual.
- A ação de edição abre dialog/drawer preenchido com `name` e `bookmaker`.
- O submit valida `name` e `bookmaker`, bloqueia submissão duplicada, mostra
  loading local, chama `updateBankroll(id, payload)`, aplica o retorno ao estado
  local e fecha/limpa o formulário em sucesso.
- Em erro, o dialog permanece aberto com os valores digitados e exibe mensagem.
- Exclusão permanece fora desta issue; se o código atual tiver botão de exclusão
  na tela, ele não deve ser ampliado nesta tarefa.

## Inventário e classificação

| Item | Responsabilidade | Classificação | Ação |
| --- | --- | --- | --- |
| `apps/web/components/bankrolls/BankrollsPage.tsx` | Listagem, criação, informação e edição de banca do usuário | `web` | Modificar |
| `apps/web/lib/api/bankrolls.ts` | Cliente e tipos de bankroll | `web` | Ajustar tipos/payload se necessário |
| `apps/web/lib/api/client.ts` | Cliente HTTP autenticado | `web` | Reutilizar sem alterar |
| `apps/web/lib/api/errors.ts` | Mensagens de erro da API | `web` | Reutilizar sem alterar |
| `apps/web/lib/format/currency.ts` | Formatação monetária | `web` | Reutilizar |
| `apps/web/components/common/StateBlock.tsx` | Loading/error/empty | `web` | Reutilizar |
| `apps/web/components/bankrolls/*test*` ou helper testável | Cobertura focada da RTS-44 | `web` | Criar conforme harness possível |

Nenhum item é `admin` ou `shared`. Não há origem legada a copiar.

## Dependências consumidas

- MUI já instalado em `apps/web`.
- Next/React já instalados em `apps/web`.
- API atual via `fetch` com cookies (`credentials: 'include'`).
- Sem nova dependência de produção ou desenvolvimento.

## Riscos e lacunas

- `GET /bankrolls/:id/bank` tem lacuna preexistente: falta `@Req` para obter
  `userId`. Não alterar backend nesta issue; manter fallback pela listagem
  quando necessário.
- `apps/web` não tem harness de testes React/DOM configurado. Cobertura de UI
  completa pode exigir dependência ou configuração fora do escopo. Implementer
  deve criar testes automatizados apenas com ferramentas já disponíveis ou
  registrar a lacuna com evidência.
- A listagem atual contém exclusão de banca, que pertence à RTS-43. Não ampliar
  nem validar como parte da RTS-44.

## Lotes pequenos

1. Criar helpers locais para normalização/validação/payload de edição de banca.
2. Atualizar cliente/tipos para payload parcial seguro de edição, se necessário.
3. Alterar `BankrollsPage` para separar criação, informações e edição.
4. Implementar dialog de informações com campos somente leitura disponíveis.
5. Implementar dialog de edição de `name` e `bookmaker` com loading, erro,
   sucesso e atualização local pelo retorno da API.
6. Adicionar testes automatizados focados nos helpers de validação/payload e
   prevenção de payload financeiro indevido, usando ferramenta já presente.
7. Rodar validações reais de `apps/web` e `git diff --check`.

## Comandos reais de validação

Configurados:

- `npm run web:typecheck`
- `npm run web:build`
- `git diff --check`

Ausentes em `apps/web/package.json` e na raiz:

- `web:lint`
- `web:test`
- script de teste específico do app web

Possível validação focada sem novo script, se houver teste puro em JS/TS
executável por dependência já instalada:

- `npx tsx --test <arquivo-de-teste>` ou alternativa equivalente já presente no
  lockfile.

## Fora do escopo explícito

- Exclusão de banca.
- Alteração de backend, DTO, controller, service, Prisma schema ou migrations.
- Alteração de autenticação, sessão, cookies, CORS ou RBAC.
- Redesign amplo da área de bankroll.
- Nova biblioteca de estado global.
- Dependências novas.
- Deploy, push, merge ou PR.

## Condições de parada do Implementer

Parar e reportar `BLOCKED` apenas se:

- `PATCH /bankrolls/:id` se mostrar incapaz de persistir `name`/`bookmaker`;
- a UI precisar expor campos financeiros editáveis para cumprir a issue;
- a solução exigir mudança de regra de negócio, backend, migration ou RBAC;
- a validação revelar que concluir a feature exige alteração arquitetural
  significativa fora de `apps/web`.
