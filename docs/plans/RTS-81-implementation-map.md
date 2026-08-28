# RTS-81 — Implementation Map

Status: `READY_FOR_IMPLEMENTATION`

## Contexto da execução

A RTS-81 estabelece o novo domínio canônico de apostas do RT Sports Manager.

O Scout original já foi executado e realizou o levantamento técnico do schema Prisma, DTOs, services, integração financeira, settlement, match linking e testes existentes.

A implementação havia sido interrompida devido a dúvidas relacionadas à compatibilidade com apostas históricas, estados legados e estratégia de migration.

Após decisão humana, esse bloqueio não existe mais.

O banco de dados foi deliberadamente resetado e não existem apostas históricas de produção que precisem ser preservadas.

A RTS-81 deixa, portanto, de ser uma migration de compatibilidade e passa a ser uma refatoração do domínio de apostas para o modelo correto do produto atual.

---

## Fontes já auditadas

O Scout original analisou:

- `AGENTS.md`
- `docs/agents/issues/INDEX.md`
- `docs/agents/issues/RTS-81.md`
- Linear RTS-81
- `apps/api/prisma/schema.prisma`
- DTOs do módulo de eventos/apostas
- `events.service.ts`
- `createBet.service.ts`
- `updateBet.service.ts`
- `deleteBet.service.ts`
- `getBet.service.ts`
- serviço de atualização de bankroll
- serviços de settlement
- match linking
- testes atualmente existentes

Não é necessário repetir o Scout completo.

O Implementer deve usar esse levantamento como ponto de partida e atualizar decisões locais quando o código atual exigir.

---

# Objetivo arquitetural

Substituir a modelagem antiga, orientada essencialmente para apostas simples, por um modelo canônico de ticket + legs.

Modelo conceitual:

    Bet
    ├── id
    ├── user
    ├── bankroll
    ├── type
    ├── status
    ├── result
    ├── stake
    ├── totalOdds
    ├── potentialReturn
    ├── actualReturn
    ├── métricas financeiras
    ├── timestamps
    └── legs[]
        ├── BetLeg
        ├── BetLeg
        └── ...

Regras de cardinalidade:

    SINGLE
    └── exatamente 1 BetLeg

    MULTIPLE
    ├── BetLeg
    ├── BetLeg
    └── 2 ou mais legs

O ticket `Bet` é a unidade financeira.

`BetLeg` é exclusivamente uma seleção esportiva pertencente ao ticket.

---

# Estado atual identificado pelo Scout

## Prisma

Arquivo principal:

`apps/api/prisma/schema.prisma`

O schema atual possui `BetType` com:

- `SINGLE`
- `MULTIPLE`
- `SYSTEM`

O novo domínio do MVP considera somente:

- `SINGLE`
- `MULTIPLE`

`SYSTEM` não faz parte do modelo canônico atual e pode ser removido ou ter suas referências adaptadas caso não exista outra funcionalidade ativa que dependa dele.

---

## Result atual

O enum `Result` atual possui:

- `pending`
- `win`
- `lose`
- `draw`
- `cashout`
- `returned`
- `void`
- `half_win`
- `half_lose`

Esse enum mistura conceitos diferentes:

- ciclo de vida do ticket;
- resultado esportivo;
- resultado financeiro;
- forma de encerramento;
- estados específicos de mercados.

A RTS-81 está autorizada a refatorar essa estrutura.

Não preservar `Result` apenas por compatibilidade histórica.

---

# Problema estrutural do modelo atual

Atualmente `Bets` representa simultaneamente:

- ticket financeiro;
- evento;
- partida;
- mercado;
- seleção;
- odd;
- resultado;
- movimentação financeira.

O ticket possui diretamente:

- `externalMatchId`
- sport
- league
- home team
- away team
- badges
- event date
- event description
- market
- category
- submarket
- selection
- odd
- stake
- potentialReturn
- actualReturn
- bankrollBalance
- unitValue
- stakeInUnits
- profit
- roi

Essa estrutura funciona para uma aposta simples porque existe apenas uma seleção.

Ela não representa corretamente uma múltipla.

Os dados relacionados a uma seleção individual devem passar para `BetLeg`.

Os dados financeiros permanecem no ticket.

---

# Novo domínio canônico

## Bet

`Bet` representa o ticket financeiro.

Deve concentrar:

- identificação;
- usuário;
- bankroll;
- tipo;
- status;
- resultado quando aplicável;
- stake;
- odd total;
- retorno potencial;
- retorno efetivo;
- profit;
- ROI;
- métricas financeiras existentes que conceitualmente pertencem ao ticket;
- timestamps;
- relação com `BetLeg[]`.

---

## BetLeg

`BetLeg` representa cada seleção esportiva pertencente ao ticket.

Deve conter, conforme necessidade real do domínio:

- id;
- betId;
- externalMatchId;
- relação com `ExternalMatch`;
- snapshot do evento quando necessário;
- esporte;
- liga;
- times;
- event date;
- descrição;
- market;
- category;
- submarket;
- selection;
- odd;
- status;
- timestamps.

`BetLeg` não pode possuir:

- stake;
- payout;
- bankroll;
- bankrollBalance;
- profit;
- ROI;
- BankrollHistory;
- movimentação financeira própria.

---

# Invariantes obrigatórias

## SINGLE

Uma aposta `SINGLE` possui:

- exatamente um ticket;
- exatamente uma leg;
- exatamente uma stake;
- uma única movimentação financeira de entrada.

Representação:

    Bet SINGLE
    └── BetLeg

---

## MULTIPLE

Uma aposta `MULTIPLE` possui:

- exatamente um ticket;
- duas ou mais legs;
- uma única stake;
- uma única movimentação financeira de entrada.

Representação:

    Bet MULTIPLE
    ├── BetLeg
    ├── BetLeg
    ├── BetLeg
    └── ...

Nunca deve ocorrer:

    Bet MULTIPLE
    ├── Leg A -> BET_PLACED
    ├── Leg B -> BET_PLACED
    └── Leg C -> BET_PLACED

O comportamento correto é:

    Bet MULTIPLE
    ├── Leg A
    ├── Leg B
    ├── Leg C
    └── UMA operação BET_PLACED

---

# Modelo financeiro

O Scout identificou que a infraestrutura financeira atual já trabalha corretamente no nível do ticket.

A relação existente é:

    BankrollHistory.betId
        ↓
    Bets.id

Essa característica deve ser preservada.

As operações financeiras relacionadas às apostas permanecem associadas ao ticket:

- `BET_PLACED`
- `BET_WIN`
- `BET_LOSS`
- `BET_VOID`
- `BET_CASHOUT`

Uma leg nunca cria diretamente nenhuma dessas operações.

---

# Stake

A stake pertence exclusivamente ao ticket.

Para uma múltipla:

    stake = R$ 20

Mesmo que existam:

    3 legs

o bankroll recebe apenas:

    1 débito correspondente à stake do ticket

e não:

    3 débitos de R$ 20

---

# Payout

O payout pertence exclusivamente ao ticket.

As legs influenciam o resultado do ticket, mas não recebem payout individual.

Representação:

    Bet
    ├── stake
    ├── potentialReturn
    ├── actualReturn
    └── payout financeiro

    BetLeg
    └── resultado esportivo da seleção

---

# Odd total

## SINGLE

Para SINGLE:

    totalOdds = odd da única leg

---

## MULTIPLE

Para MULTIPLE:

    totalOdds = produto das odds das legs

Exemplo:

    Leg A = 1.50
    Leg B = 1.80
    Leg C = 2.00

Resultado:

    totalOdds = 1.50 × 1.80 × 2.00
    totalOdds = 5.40

O cálculo deve respeitar a precisão decimal adotada atualmente pelo domínio.

---

# Estados do ticket

O ciclo de vida do ticket deve ser separado de seu resultado.

Modelo conceitual recomendado:

- `OPEN`
- `SETTLED`
- `CASHED_OUT`
- `CANCELLED`

Os nomes podem ser adaptados caso exista justificativa técnica concreta.

A regra fundamental é:

`cashout` não deve continuar misturado com resultado esportivo.

---

# Resultado do ticket

Resultado mínimo esperado:

- `WON`
- `LOST`
- `VOID`

Enquanto a aposta estiver aberta, o resultado pode permanecer nulo.

Não tratar genericamente `draw` como resultado financeiro do ticket.

`returned` deve ser representado pela semântica de devolução/VOID quando aplicável.

---

# Estados de BetLeg

Estados mínimos:

- `OPEN`
- `WON`
- `LOST`
- `VOID`

Quando necessário para mercados atualmente suportados, especialmente handicap asiático, podem existir:

- `HALF_WON`
- `HALF_LOST`

Esses estados pertencem à leg e não devem obrigatoriamente virar estados equivalentes do ticket.

---

# Settlement

O settlement atual é orientado a apostas simples.

O Scout identificou dependências que assumem diretamente:

- `Bets.externalMatch`
- `Bets.market`
- `Bets.selection`
- `Bets.result`

A RTS-81 não deve implementar o motor completo de settlement automático para múltiplas.

Entretanto, deve adaptar o domínio o suficiente para:

- manter SINGLE funcional;
- manter a aplicação compilando;
- permitir leitura das legs;
- preparar a arquitetura para settlement posterior de múltiplas.

Para SINGLE, o settlement poderá trabalhar através da única leg.

Para MULTIPLE, settlement automático completo permanece fora do escopo desta issue.

---

# Bankroll

O Scout identificou o fluxo atual de criação:

1. resolver ou criar `ExternalMatch`;
2. carregar bankroll;
3. calcular stake;
4. criar ticket;
5. realizar `BET_PLACED`.

Esse comportamento financeiro deve ser preservado.

O novo fluxo será:

1. validar ticket;
2. validar legs;
3. resolver os `ExternalMatch` das legs;
4. calcular odd total;
5. calcular retorno potencial;
6. criar `Bet`;
7. criar `BetLeg[]`;
8. executar exatamente uma movimentação `BET_PLACED`.

---

# Inconsistência financeira já identificada

O Scout identificou uma inconsistência existente relacionada à unidade da stake.

Atualmente:

- `CreateBetService` armazena `Bets.stake` como stake em unidades;
- a movimentação financeira multiplica stake em unidades por `unitValue`;
- partes do `UpdateBetService` posteriormente tratam `stake` como valor monetário;
- `CalculateARService` trata stake novamente como unidades.

Essa inconsistência é real.

A RTS-81 não deve silenciosamente alterar regras financeiras sem compreender impacto.

O novo modelo pode reorganizar estruturalmente o domínio, mas qualquer alteração na semântica financeira da stake que possa mudar saldo ou payout deve respeitar a condição de parada.

---

# Migration

A estratégia antiga de migration foi descartada.

Não fazer:

- backfill de bets antigas;
- compatibility legs;
- reconstrução de antigas MULTIPLE;
- reconstrução de SYSTEM;
- preservação artificial de `Result`;
- duplicação de campos apenas para registros históricos.

O banco foi deliberadamente resetado.

A migration deve representar o modelo correto do produto atual.

Não editar migrations históricas já versionadas.

Criar uma nova migration.

---

# Batch 1 — Prisma e fundação do domínio

Alterar:

`apps/api/prisma/schema.prisma`

Implementar:

- `BetType` canônico;
- status do ticket;
- resultado do ticket;
- status das legs;
- modelo `BetLeg`;
- relação `Bets -> BetLeg[]`;
- relação `BetLeg -> ExternalMatch`;
- reorganização dos campos que pertencem às legs.

Preservar no ticket todos os dados financeiros.

Depois:

- executar Prisma format;
- executar Prisma validate;
- executar Prisma generate;
- revisar SQL da migration.

---

# Batch 2 — DTOs e validação

Adaptar os DTOs de criação, leitura e atualização.

O create deve passar a trabalhar conceitualmente com:

    betType
    stake
    legs[]

Cada leg deve receber seus dados específicos de:

- evento;
- mercado;
- seleção;
- odd.

Regras obrigatórias:

    SINGLE
    legs.length === 1

    MULTIPLE
    legs.length >= 2

Rejeitar:

    SINGLE + 0 legs
    SINGLE + 2 ou mais legs
    MULTIPLE + 0 legs
    MULTIPLE + 1 leg

Não aceitar em leg:

- stake;
- payout;
- bankroll;
- profit;
- ROI.

---

# Batch 3 — CreateBetService

Refatorar o caminho de criação.

Fluxo esperado:

    request
      ↓
    validar Bet
      ↓
    validar legs
      ↓
    resolver ExternalMatch por leg
      ↓
    calcular totalOdds
      ↓
    calcular potentialReturn
      ↓
    criar Bet
      ↓
    criar BetLeg[]
      ↓
    UMA chamada financeira BET_PLACED

Para SINGLE:

    1 Bet
    1 BetLeg
    1 BET_PLACED

Para MULTIPLE:

    1 Bet
    N BetLeg
    1 BET_PLACED

Nenhuma leg deve chamar diretamente o serviço de bankroll.

---

# Batch 4 — Read

Adaptar leitura para incluir legs.

O ticket retornado deve permitir ao consumidor entender:

- tipo;
- stake;
- odd total;
- resultado;
- status;
- retorno;
- legs.

Cada leg deve trazer os dados esportivos necessários.

---

# Batch 5 — Update

Adaptar atualização ao novo domínio.

Evitar manter campos duplicados entre ticket e leg apenas por compatibilidade com o modelo anterior.

Mudanças relacionadas a stake/payout devem continuar sendo tratadas no ticket.

Settlement automático completo de MULTIPLE não faz parte deste batch.

---

# Batch 6 — Delete e VOID

Preservar refund exclusivamente no ticket.

Nunca realizar refund por leg.

Fluxo conceitual:

    Bet VOID
      ↓
    UMA operação BET_VOID

Não:

    Leg A VOID -> refund
    Leg B VOID -> refund
    Leg C VOID -> refund

---

# Batch 7 — Compatibilidade do settlement atual

Mapear e adaptar dependências atuais do modelo antigo.

Arquivos identificados pelo Scout incluem serviços relacionados a:

- bet settlement;
- calculation;
- event batch processor;
- pending bets;
- early winner;
- match linking.

Objetivo da RTS-81:

- manter SINGLE operacional;
- impedir quebra estrutural;
- preparar MULTIPLE para futura implementação.

Não implementar toda a lógica de settlement de múltiplas nesta issue.

---

# Batch 8 — Testes

Criar testes automatizados focados no domínio novo.

Cobertura obrigatória:

1. SINGLE com exatamente uma leg é válido.
2. SINGLE sem legs é rejeitado.
3. SINGLE com mais de uma leg é rejeitado.
4. MULTIPLE com duas legs é válido.
5. MULTIPLE com três ou mais legs é válido.
6. MULTIPLE com apenas uma leg é rejeitado.
7. odd total de SINGLE corresponde à odd da leg.
8. odd total de MULTIPLE corresponde à composição das legs.
9. SINGLE gera apenas uma movimentação `BET_PLACED`.
10. MULTIPLE gera apenas uma movimentação `BET_PLACED`.
11. legs não criam operação financeira.
12. leg WON funciona.
13. leg LOST funciona.
14. leg VOID funciona.
15. ticket pode ser lido incluindo legs.
16. `BankrollHistory.betId` continua ligado ao ticket.
17. VOID/refund ocorre no nível do ticket.
18. relações Prisma permanecem consistentes.

---

# Validação obrigatória

Executar usando os comandos/scripts existentes no monorepo.

Prisma:

    prisma format
    prisma validate
    prisma generate

Quando os comandos forem expostos por npm/pnpm scripts, preferir os scripts versionados do projeto.

Executar também:

- migration SQL review;
- Jest dos módulos afetados;
- testes específicos da RTS-81;
- API typecheck;
- API build;
- API lint;
- `git diff --check`.

Todas as validações técnicas autorizadas devem ser executadas autonomamente.

---

# Documentação

Atualizar documentação necessária para registrar:

- Bet como ticket;
- BetLeg como seleção;
- regra SINGLE;
- regra MULTIPLE;
- cardinalidade;
- stake no ticket;
- payout no ticket;
- ausência de movimentação financeira nas legs;
- responsabilidades futuras de settlement.

---

# Fora do escopo

Não implementar nesta RTS:

- OCR;
- PDF parsing;
- IA;
- ingestão inteligente;
- upload de comprovante;
- interface de revisão de apostas importadas;
- analytics avançado;
- integração com bookmakers;
- settlement automático completo de múltiplas;
- redesign amplo de frontend;
- deploy;
- alteração de DNS;
- push;
- merge.

---

# Dependências futuras

A RTS-81 estabelece a fundação para trabalhos posteriores relacionados a:

- contratos de ingestão;
- integração completa com bankroll;
- extração de apostas;
- upload de comprovantes;
- revisão no frontend;
- settlement automático;
- analytics.

Essas funcionalidades não devem ser antecipadas nesta implementação.

---

# Condições de parada

O Implementer deve parar e solicitar decisão humana somente quando encontrar:

- nova regra financeira que possa alterar stake;
- nova regra financeira que possa alterar payout;
- possibilidade de duplicação de movimentação financeira;
- regra de settlement não coberta pelo domínio;
- necessidade real de preservar dados históricos;
- alteração arquitetural significativa fora do domínio Betting;
- nova decisão de produto não definida pela RTS-81.

O Implementer NÃO deve parar apenas porque:

- `Result` precisa ser removido;
- `Result` precisa ser substituído;
- `SYSTEM` precisa ser removido;
- DTO legado precisa ser refatorado;
- `Bets.externalMatchId` precisa mudar;
- campos de mercado precisam migrar para `BetLeg`;
- services antigos precisam ser adaptados;
- migration antiga não representa o novo modelo;
- testes antigos precisam ser atualizados.

Essas alterações estão explicitamente autorizadas.

---

# Resultado esperado

Ao final da RTS-81, o domínio deve representar:

    User
      │
      └── Bankroll
            │
            └── Bet
                ├── financial data
                ├── status/result
                ├── stake
                ├── totalOdds
                ├── payout/returns
                │
                └── legs[]
                    ├── BetLeg
                    ├── BetLeg
                    └── ...

A responsabilidade deve estar claramente separada:

    Bet
    └── responsabilidade financeira do ticket

    BetLeg
    └── responsabilidade esportiva da seleção

E as invariantes finais devem ser:

    SINGLE   = 1 ticket + 1 leg + 1 stake
    MULTIPLE = 1 ticket + N legs + 1 stake

Nenhuma leg movimenta bankroll independentemente.

Status final esperado após implementação e validações:

`READY_FOR_HUMAN_REVIEW`

Se alguma condição de parada real for encontrada:

`BLOCKED`
`BLOCKED`
