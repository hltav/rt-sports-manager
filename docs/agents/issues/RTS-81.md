# RTS-81 — Modelar domínio canônico de apostas SINGLE, MULTIPLE e BetLeg

Status operacional: `execution-ready`

## Objetivo

Redesenhar o domínio de apostas para o modelo canônico do RT Sports Manager, suportando corretamente apostas `SINGLE` e `MULTIPLE` através de uma estrutura de ticket (`Bet`) + seleções (`BetLeg`).

A modelagem legada foi criada essencialmente para apostas simples e não deve limitar a nova arquitetura.

O banco foi deliberadamente resetado. Não existem apostas históricas de produção que precisem ser preservadas.

## Premissas autorizadas

- Não preservar compatibilidade artificial com registros de apostas antigos.
- Não criar backfill de apostas antigas.
- Não manter estruturas legadas apenas porque eram usadas pelo schema anterior.
- É permitido refatorar schema Prisma, enums, DTOs, services e testes do domínio Betting.
- O novo modelo passa a ser a fonte da verdade.
- `Bet` representa o ticket financeiro.
- `BetLeg` representa cada seleção esportiva do ticket.
- `SINGLE` possui exatamente 1 leg.
- `MULTIPLE` possui 2 ou mais legs.
- `stake`, `payout`, retorno e movimentações financeiras pertencem exclusivamente ao ticket.
- `BetLeg` nunca gera movimentação financeira independente.
- Uma múltipla deve gerar apenas um débito de stake.
- O histórico financeiro continua relacionado ao ticket `Bet`.
- O tipo canônico de aposta para este produto é `SINGLE | MULTIPLE`.
- `SYSTEM` não faz parte do novo domínio canônico e pode ser removido/adaptado junto com suas dependências se não existir outra funcionalidade ativa que o exija.

## Modelo canônico

### Bet

`Bet` representa o ticket da aposta.

Deve concentrar:

- id;
- usuário;
- bankroll;
- tipo (`SINGLE` ou `MULTIPLE`);
- estado de ciclo de vida;
- resultado do ticket quando aplicável;
- stake;
- odd total;
- retorno potencial;
- retorno efetivo;
- métricas financeiras já pertencentes ao ticket;
- datas relevantes;
- relação `legs`.

Campos de evento, mercado e seleção que conceitualmente pertencem a uma seleção devem migrar para `BetLeg` quando possível.

### BetLeg

`BetLeg` representa uma seleção pertencente ao ticket.

Deve concentrar, conforme o domínio existente:

- `betId`;
- evento/partida;
- relação com `ExternalMatch` quando aplicável;
- snapshot necessário do evento;
- mercado;
- categoria/submercado quando aplicável;
- seleção;
- odd;
- estado da leg;
- datas de criação/encerramento.

`BetLeg` NÃO possui:

- stake;
- payout;
- bankroll;
- movimentação financeira;
- histórico financeiro próprio.

## Estados

O modelo antigo mistura ciclo de vida, resultado e forma de encerramento através de `Result`.

A implementação está autorizada a separar esses conceitos.

### Estado do ticket

O ticket deve possuir estado de ciclo de vida explícito, por exemplo:

- `OPEN`;
- `SETTLED`;
- `CASHED_OUT`;
- `CANCELLED`.

Os nomes finais podem ser ajustados pelo Implementer se houver razão técnica concreta, mantendo a separação conceitual.

### Resultado do ticket

Resultado esportivo/financeiro deve ser separado do estado de ciclo de vida.

Conjunto mínimo:

- `WON`;
- `LOST`;
- `VOID`.

O resultado pode permanecer nulo enquanto o ticket estiver aberto.

`cashout` não deve ser tratado como resultado esportivo.

`returned` deve ser representado pela semântica de `VOID`/devolução quando aplicável.

`draw` não deve existir como resultado financeiro genérico do ticket apenas por legado.

### Estado da leg

Conjunto mínimo:

- `OPEN`;
- `WON`;
- `LOST`;
- `VOID`.

`HALF_WON` e `HALF_LOST` podem existir nas legs se forem necessários para mercados já suportados, especialmente handicap asiático.

A RTS-81 deve modelar corretamente esses estados, mas não precisa implementar todo o motor automático de settlement de múltiplas.

## Invariantes obrigatórias

### SINGLE

- exatamente 1 `BetLeg`;
- uma única stake;
- um único ticket;
- uma única movimentação financeira de entrada.

### MULTIPLE

- 2 ou mais `BetLeg`;
- odd total derivada da composição das odds das legs;
- uma única stake;
- um único ticket;
- uma única movimentação financeira de entrada;
- nenhuma leg movimenta bankroll independentemente.

### Financeiro

- `BankrollHistory.betId` continua apontando para o ticket;
- `BET_PLACED`, `BET_WIN`, `BET_LOSS`, `BET_VOID` e `BET_CASHOUT` continuam sendo operações do ticket;
- criação de legs não cria `BankrollHistory`;
- atualização de legs não cria débito/crédito financeiro automaticamente;
- payout pertence ao ticket.

## Escopo autorizado

- Auditar o schema Prisma atual.
- Refatorar `BetType`.
- Refatorar/remover `Result` quando necessário.
- Criar enums canônicos de status/result.
- Criar `BetLeg`.
- Alterar relações entre `Bets`, `BetLeg` e `ExternalMatch`.
- Adaptar DTOs.
- Adaptar create/read/update/delete dentro do domínio Betting.
- Adaptar settlement existente apenas no nível necessário para manter compilação e comportamento SINGLE coerente.
- Adaptar integração com bankroll apenas para preservar a invariante de uma movimentação por ticket.
- Criar migration adequada ao banco resetado.
- Atualizar fixtures/seeds/factories impactados.
- Criar testes focados no novo domínio.
- Atualizar documentação.

## Migration

A migration desta issue deve refletir o modelo correto do produto atual.

Não é necessário:

- preservar bets antigas;
- criar compatibility legs;
- executar backfill;
- manter `Result` por dados históricos;
- reconstruir antigas apostas `MULTIPLE` ou `SYSTEM`.

Não editar migrations históricas já versionadas.

Criar nova migration coerente com o estado atual do schema.

## Fora do escopo

- OCR/PDF.
- IA.
- Pipeline de ingestão.
- UI de importação.
- Integração com bookmakers.
- Analytics avançado.
- Settlement automático completo de múltiplas.
- Redesign amplo do frontend.
- Reestruturação financeira fora das invariantes descritas aqui.

## Scout obrigatório

O Scout existente já mapeou:

- Prisma;
- DTOs;
- services;
- bankroll;
- settlement;
- match linking;
- testes.

Não refazer a análise do zero.

Atualizar o implementation map existente usando as decisões desta spec.

## Validação mínima

- `prisma format`;
- `prisma validate`;
- `prisma generate`;
- revisão da migration SQL;
- Jest dos módulos afetados;
- testes focados em SINGLE/MULTIPLE;
- build/typecheck/lint da API;
- `git diff --check`.

## Testes obrigatórios

Cobrir pelo menos:

- criação de SINGLE com exatamente 1 leg;
- rejeição de SINGLE com zero legs;
- rejeição de SINGLE com mais de 1 leg;
- criação de MULTIPLE com 2+ legs;
- rejeição de MULTIPLE com menos de 2 legs;
- odd total da múltipla;
- uma única movimentação financeira para stake;
- nenhuma movimentação financeira criada pelas legs;
- leg WON;
- leg LOST;
- leg VOID;
- leitura do ticket com suas legs;
- comportamento financeiro de ticket preservado.

## Condição de parada

Parar apenas se surgir:

- nova regra financeira capaz de alterar ou duplicar stake/payout;
- nova regra de negócio não coberta por esta spec;
- necessidade real de preservar dados históricos que contradiga a premissa de banco resetado;
- alteração arquitetural significativa fora do domínio Betting.

Não parar apenas porque:

- `Result` precisa ser removido/refatorado;
- DTO legado precisa mudar;
- serviço legado depende de campos que agora pertencem a `BetLeg`;
- `SYSTEM` precisa ser removido;
- migration antiga não representa o novo modelo.

Essas refatorações estão autorizadas pela RTS-81.
