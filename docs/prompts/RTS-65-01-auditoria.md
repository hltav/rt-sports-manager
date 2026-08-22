# Prompt 1 — Auditoria arquitetural da RTS-65

Copie o conteúdo abaixo para uma nova sessão do Codex aberta na raiz do
monorepo.

```text
Estamos executando a RTS-65 do RT Sports Manager.

Antes de trabalhar, localize e leia todos os AGENTS.md aplicáveis. Informe os
caminhos encontrados e resuma as regras ativas. Não altere nada antes de
concluir essa verificação.

Contexto esperado:

1. O monorepo atual do RT Sports Manager, que é o único destino permitido para
   alterações.
2. O repositório do frontend legado, disponível no mesmo workspace do VS Code e
   tratado estritamente como somente leitura.

Se você não conseguir acessar os dois repositórios, pare e informe exatamente
qual caminho ou permissão está ausente. Não tente reconstruir o frontend por
suposição.

Objetivo desta etapa:

Comparar o frontend legado com o monorepo e completar o inventário e o plano em
docs/plans/RTS-65-separacao-frontend.md.

Autorização de escrita desta etapa:

- Você pode modificar exclusivamente
  docs/plans/RTS-65-separacao-frontend.md.
- Não modifique código, configurações, manifests, lockfiles ou o repositório
  legado.

Inspecione, com caminhos e evidências:

- package.json, package-lock.json e configurações de workspace;
- versão e estrutura do Next.js;
- App Router ou Pages Router;
- rotas, layouts, páginas e middlewares;
- componentes, hooks, contexts, providers e stores;
- clientes HTTP, interceptors e serviços;
- autenticação, sessão, cookies e persistência local;
- guards e proteções de rota no frontend;
- chamadas e contratos usados da apps/api;
- variáveis de ambiente, registrando apenas nomes e finalidade, nunca valores;
- aliases de importação;
- dependências de UI e estilos;
- testes e comandos de build, typecheck e lint;
- funcionalidades administrativas;
- funcionalidades do usuário;
- código possivelmente compartilhável;
- arquivos duplicados, estáticos, mortos ou inconclusivos.

Classifique cada item relevante como:

- web
- admin
- shared
- temporary
- obsolete
- needs-decision

Para cada classificação, registre:

- caminho de origem;
- responsabilidade;
- imports e dependências relevantes;
- evidência de uso;
- destino proposto;
- issue responsável entre RTS-66, RTS-67, RTS-68 e RTS-69;
- risco ou decisão pendente.

Regras obrigatórias:

- Não copie diretórios inteiros.
- Não classifique algo como shared apenas pelo nome ou por duplicação.
- Não proponha alteração de backend sem demonstrar a incompatibilidade.
- Não trate proteção visual como autorização administrativa.
- Não copie .env, secrets, tokens, caches, builds ou node_modules.
- Não invente comandos, rotas, contratos ou diretórios.
- Use somente evidências do código.

Ao concluir:

1. Apresente um resumo executivo.
2. Informe o arquivo documental alterado.
3. Liste riscos e decisões pendentes.
4. Proponha o conteúdo exato do Lote 1.
5. Liste todos os arquivos que o Lote 1 criaria ou modificaria.
6. Não implemente o Lote 1 até receber autorização explícita.
```
