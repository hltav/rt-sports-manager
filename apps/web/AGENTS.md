# AGENTS.md — Aplicação do usuário

## Escopo

Este diretório contém exclusivamente a aplicação destinada aos usuários do RT
Sports Manager. As regras do `AGENTS.md` da raiz continuam válidas.

## Responsabilidades permitidas

- Landing page e navegação pública.
- Autenticação e recuperação de acesso do usuário, preservando o comportamento
  existente.
- Perfil e configurações do usuário.
- Gestão da banca do usuário.
- Eventos, apostas e operações destinadas ao usuário.
- Dashboard e estatísticas do usuário.
- Estados, hooks, componentes e clientes necessários a essas funcionalidades.

## Responsabilidades proibidas

- Gestão administrativa de usuários, planos, pagamentos ou configurações
  globais.
- Telas administrativas, auditoria interna e operações privilegiadas.
- Regras de autorização administrativa.
- Componentes que importem diretamente páginas ou rotas de `apps/web_admin`.
- Implementações temporárias que contornem validações do backend.

## Regras arquiteturais

- Preserve a arquitetura do Next.js identificada no frontend legado, salvo
  decisão documentada no plano de migração.
- Não misture componentes de rota com componentes genuinamente reutilizáveis.
- Código específico de página permanece em `apps/web`.
- Candidatos a pacote compartilhado devem primeiro ser registrados no plano;
  não os extraia automaticamente.
- Centralize acesso à API conforme o padrão existente e não duplique clientes
  HTTP sem necessidade.
- Não altere formatos de payload, endpoints ou contratos da API.
- Não modifique autenticação, cookies, sessão, CORS ou RBAC nesta aplicação sem
  autorização explícita.
- Preserve acessibilidade, estados de carregamento e tratamento de erros que já
  existam no legado.
- Não introduza redesign durante a migração.

## Validação

- Descubra e registre os comandos reais antes de executá-los.
- Execute build, typecheck, lint e testes configurados para `apps/web`.
- Verifique que imports administrativos não estejam presentes no bundle.
- Compare rotas e comportamentos migrados com o frontend legado.
- Documente falhas preexistentes separadamente.
