# Prompt 2 — Implementação controlada da RTS-65

Use este prompt somente depois de revisar o inventário produzido pelo Prompt 1.
Substitua os campos entre colchetes antes de executar.

```text
O inventário arquitetural da RTS-65 foi revisado.

Implemente somente o Lote 1 aprovado em
docs/plans/RTS-65-separacao-frontend.md.

Decisões aprovadas:

[COLE AQUI AS DECISÕES APROVADAS E OS ITENS DA MATRIZ AUTORIZADOS]

Arquivos autorizados:

[COLE AQUI A LISTA EXATA DE ARQUIVOS QUE PODEM SER CRIADOS OU MODIFICADOS]

Antes de editar:

1. Leia todos os AGENTS.md aplicáveis.
2. Confirme que o repositório legado será mantido somente leitura.
3. Registre branch, commit atual e estado do working tree.
4. Preserve alterações preexistentes do usuário.
5. Execute e registre o baseline aplicável.
6. Compare a lista planejada com a lista de arquivos autorizados.

Se precisar alterar um arquivo fora da lista autorizada, pare e solicite nova
autorização antes de continuar.

Restrições:

- Não modificar o repositório legado.
- Não copiar diretórios inteiros cegamente.
- Não executar RTS-66, RTS-67, RTS-68 ou RTS-69 por antecipação.
- Não alterar regras de negócio, controllers, services, DTOs, Prisma ou
  migrations da API.
- Não alterar RBAC, cookies, CORS, sessão ou autenticação.
- Não atualizar dependências sem autorização explícita.
- Não migrar .env, secrets, tokens, caches, builds ou node_modules.
- Não fazer redesign ou criar funcionalidades.
- Não fazer commit, push, merge ou abrir PR.

Implemente em alterações pequenas e revise imports após cada grupo de arquivos.

Validação obrigatória:

- Execute os comandos de API afetados e compare com o baseline.
- Execute build, typecheck, lint e testes disponíveis dos frontends afetados.
- Verifique que apps/api permanece independente.
- Verifique que código administrativo não entrou no bundle de apps/web.
- Revise o diff completo.
- Atualize em docs/plans/RTS-65-separacao-frontend.md apenas as decisões,
  arquivos migrados e resultados de validação realmente executados.

Ao concluir, informe:

1. resumo das alterações;
2. arquivos criados e modificados;
3. arquivos deliberadamente não migrados;
4. comandos e resultados;
5. falhas preexistentes e falhas novas;
6. riscos e decisões pendentes;
7. próximo lote recomendado.

Pare antes do commit e aguarde minha revisão.
```
