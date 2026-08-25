# RTS-67 — Migrar área do usuário para apps/web

## Objetivo

Migrar para `apps/web` somente as funcionalidades destinadas ao usuário final,
preservando o isolamento do painel administrativo e incorporando responsividade
na própria migração.

## Escopo

- landing page e autenticação do usuário;
- perfil e preenchimento de dados;
- bankroll;
- eventos do usuário;
- dashboard do usuário;
- ajustes de imports realmente compartilhados;
- validação de rotas, sessão e build independente;
- responsividade em celular, tablet e desktop.

## Responsividade obrigatória

Em cada lote migrado, validar especialmente headers/navegação, formulários,
tabelas/listas, cards/grids, dialogs/drawers, ações principais, textos/métricas,
overflow horizontal, espaçamento e densidade. Evitar larguras fixas
desnecessárias e preservar identidade visual e fluxos existentes; isso não é um
redesign.

## Critérios de aceite

- autenticação, perfil, bankroll, eventos e dashboard funcionam em `apps/web`;
- nenhuma rota ou código administrativo integra o bundle;
- build e inicialização independentes funcionam;
- `apps/web` consome a API NestJS compartilhada sem alterar seus contratos;
- operações essenciais permanecem utilizáveis em mobile, tablet e desktop;
- não há overflow nem ações essenciais inacessíveis nos viewports validados.

## Dependências e relações

- RTS-65: separação estrutural concluída; não deve ser refeita.
- RTS-60: issue arquitetural pai.
- RTS-86: bloqueada por esta issue e deve ser considerada somente para evitar
  decisões que impeçam o futuro fluxo de importar/revisar/confirmar apostas.
  RTS-86 não autoriza antecipar sua implementação dentro da RTS-67.
- RTS-80 e RTS-66 são relacionadas, não extensão automática deste escopo.

## Restrições

- obedecer `AGENTS.md` raiz e `apps/web/AGENTS.md`;
- frontend legado é fonte somente leitura;
- não migrar telas/regras administrativas para `apps/web`;
- não alterar API, Prisma, migrations, cookies, CORS, RBAC ou sessão fora do que
  já existe e é necessário preservar;
- não adicionar Go, Python, analytics, IA ou recursos avançados;
- não atualizar dependências estruturalmente durante a migração;
- não realizar redesign.

## Saída do Scout

`docs/plans/RTS-67-implementation-map.md`

O mapa deve dividir a migração em lotes suficientemente pequenos para que o
Implementer valide cada fluxo sem exigir acompanhamento humano contínuo.