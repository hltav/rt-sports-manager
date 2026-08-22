# AGENTS.md — Painel administrativo

## Escopo

Este diretório contém exclusivamente o painel administrativo do RT Sports
Manager. As regras do `AGENTS.md` da raiz continuam válidas.

## Responsabilidades permitidas

- Autenticação de acesso ao painel, preservando o mecanismo aprovado.
- Gestão administrativa de usuários e entidades do sistema.
- Operações privilegiadas e configurações globais.
- Dashboards, relatórios, auditoria e observabilidade administrativa.
- Estados, hooks, componentes e clientes necessários ao painel.

## Responsabilidades proibidas

- Páginas destinadas à experiência comum do usuário.
- Reimplementação de regras de negócio que pertencem ao backend.
- Autorização baseada somente em esconder botões, links ou rotas.
- Importação direta de páginas e estados específicos de `apps/web`.
- Contornos temporários de RBAC, cookies, CORS ou validações da API.

## Regras arquiteturais e de segurança

- Toda operação privilegiada deve ser autorizada no backend.
- Guards e proteções do frontend melhoram a experiência, mas não substituem a
  validação da API.
- Não altere RBAC, cookies, sessão, CORS ou autenticação durante a RTS-65 sem
  autorização explícita da RTS-69.
- Não compartilhe stores ou estado de sessão diretamente com `apps/web`.
- Código específico do painel permanece em `apps/web_admin`.
- Candidatos a pacotes compartilhados devem ser registrados antes da extração.
- Não altere formatos de payload, endpoints ou contratos da API.
- Não introduza redesign durante a migração.
- Não use variáveis públicas para armazenar secrets administrativos.

## Validação

- Descubra e registre os comandos reais antes de executá-los.
- Execute build, typecheck e testes configurados para `apps/web_admin`.
- Verifique que o painel possa ser construído independentemente de `apps/web`.
- Verifique que funcionalidades privilegiadas continuem dependendo da API.
- Documente falhas preexistentes separadamente.
