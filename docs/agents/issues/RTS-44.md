# RTS-44 — Integrar info e edição de bancas no frontend

Status operacional: `execution-ready-after-RTS-67`

## Objetivo

Permitir visualizar informações e editar bankrolls em `apps/web` usando os contratos existentes.

## Escopo autorizado

- Reusar páginas/componentes/clientes introduzidos pela RTS-67.
- Exibir informações da banca.
- Integrar formulário de edição.
- Tratar validação, loading, sucesso e erro.
- Atualizar estado/listagem após edição.
- Manter responsividade e acessibilidade.

## Fora do escopo

Alterar modelo financeiro, regras do backend, Prisma ou contratos públicos sem autorização específica.

## Scout obrigatório

Primeiro verificar o que a RTS-67 já entregou. Se info/edição já estiverem implementadas e validadas, não duplicar código; registrar evidências e recomendar fechamento ou redução do escopo.

## Validação mínima

Frontend typecheck/build, fluxo de edição e erro, ausência de código administrativo e `git diff --check`.

## Condição de parada

Parar diante de lacuna de contrato backend ou comportamento financeiro ambíguo.
