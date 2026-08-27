# RTS-17 — Separar eventos pendentes e finalizados no frontend

## Objetivo

Separar na listagem de eventos/apostas do `apps/web` os itens pendentes dos já
finalizados, usando o domínio e os contratos reais existentes no repositório.

## Escopo

- Localizar a tela/listagem atual de eventos.
- Identificar o campo/status real que diferencia pendente de finalizado.
- Usar os contratos atuais da API.
- Não inventar novos estados.
- Definir a separação por abas, seções ou filtro com base na estrutura visual já
  existente.
- Adicionar testes focados para classificação/apresentação.

## Critérios de aceite

- Eventos pendentes ficam claramente separados dos finalizados.
- Lista vazia não quebra a interface.
- Estados desconhecidos não quebram renderização.
- Comportamento existente de acesso/detalhes continua funcional.
- Testes focados cobrem a classificação/apresentação.

## Fora de escopo

- Alterar settlement.
- Alterar regras financeiras.
- Alterar Prisma ou migrations.
- Backend novo, salvo se o contrato atual tornar a feature tecnicamente
  impossível.
- Redesign geral da página.
- Deploy, push, merge ou commit sem autorização.

## Validação esperada

- Testes focados.
- Web typecheck.
- Web build.
- Lint, se configurado.
- `git diff --check`.

## Condição de bloqueio

Se o contrato atual não permitir distinguir pendente de finalizado com
segurança, reportar `BLOCKED`. Caso contrário, finalizar como
`READY_FOR_HUMAN_REVIEW`.
