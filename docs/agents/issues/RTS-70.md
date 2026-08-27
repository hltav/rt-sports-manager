# RTS-70 — Containerizar web e web_admin separadamente

Status operacional: `execution-ready`

## Objetivo

Entregar uma infraestrutura local reproduzível em que `apps/web` e `apps/web_admin` sejam construídos e executados como serviços independentes.

Cada frontend deve possuir:

- imagem própria;
- processo próprio;
- healthcheck próprio;
- configuração explícita;
- limites de recursos quando executado pelo Compose;
- isolamento entre bundle do usuário e bundle administrativo.

A infraestrutura deve integrar esses serviços ao ambiente Docker/Compose atual sem executar deploy remoto.

## Contexto

A separação estrutural dos frontends já foi concluída.

Estruturas oficiais:

- frontend do usuário: `apps/web`
- frontend administrativo: `apps/web_admin`

Não utilizar `apps/admin` se ele não for o workspace real atual.

RTS-66 e RTS-67 já foram concluídas.

O Scout deve confirmar o estado real do repositório antes de modificar infraestrutura.

## Fonte da verdade

Usar:

- `AGENTS.md`
- esta spec
- arquitetura atual do monorepo
- Dockerfiles existentes
- arquivos Compose existentes
- documentação de infraestrutura
- scripts dos workspaces
- configuração atual de Next.js
- Linear RTS-70

Não reconstruir a infraestrutura a partir do zero se já houver padrões reutilizáveis no monorepo.

## Escopo autorizado

- Auditar Docker/Compose atual.
- Auditar configuração de build de `apps/web`.
- Auditar configuração de build de `apps/web_admin`.
- Criar ou ajustar Dockerfile para `apps/web`.
- Criar ou ajustar Dockerfile para `apps/web_admin`.
- Preferir builds multi-stage.
- Usar modo standalone do Next.js quando tecnicamente compatível e vantajoso.
- Criar healthchecks independentes.
- Adicionar ambos os serviços ao Compose aplicável.
- Configurar variáveis públicas necessárias ao build/runtime.
- Definir limites razoáveis de CPU/memória no Compose.
- Integrar reverse proxy local quando já fizer parte da arquitetura.
- Documentar execução, build, healthcheck e configuração.
- Validar que nenhum secret entra em imagem.
- Executar smoke tests locais.
- Fazer pequenos ajustes de configuração Next necessários para containerização.

## Fora do escopo

- Deploy remoto.
- Provisionamento de VPS.
- Alteração de DNS.
- Registro de domínio.
- Certificados de produção.
- Secrets reais.
- Mudança funcional de backend.
- Mudança de RBAC.
- Mudança de CORS fora do necessário para demonstrar uma incompatibilidade.
- Mudança de cookies.
- Alteração de banco.
- Migration.
- Refatoração funcional ampla de frontend.
- Redesign.
- Push.
- Merge.

## Isolamento obrigatório

Os serviços devem permanecer separados.

Modelo esperado:

    web
    └── apps/web

    web_admin
    └── apps/web_admin

Não criar uma imagem única contendo os dois frontends como uma única aplicação.

Não fazer o painel administrativo integrar o bundle do usuário.

Não fazer o frontend do usuário integrar código administrativo apenas para simplificar o Dockerfile.

## Dockerfiles

Preferir build multi-stage.

Cada imagem deve:

- instalar apenas dependências necessárias ao build;
- executar build do workspace correto;
- copiar somente os artefatos necessários para runtime;
- evitar incluir código/artefatos desnecessários;
- executar como usuário não-root quando compatível com a stack atual;
- possuir comando de inicialização determinístico.

Verificar `.dockerignore`.

Não copiar:

- `.env`;
- certificados;
- chaves;
- `.git`;
- caches desnecessários;
- coverage;
- arquivos temporários locais;
- secrets.

## Next.js

Auditar a configuração atual antes de ativar standalone.

Se apropriado, utilizar:

`output: 'standalone'`

mas não alterar comportamento da aplicação além do necessário para a execução em container.

Validar que assets estáticos e arquivos de `public` sejam incluídos corretamente.

## Healthchecks

Criar healthcheck independente para cada frontend.

O healthcheck deve confirmar que o processo HTTP está realmente respondendo.

Evitar healthcheck que valide apenas existência do processo.

Se a aplicação não possuir endpoint dedicado de health, usar uma rota pública estável somente quando isso não introduzir efeitos colaterais.

## Compose

Adicionar serviços de forma compatível com a infraestrutura existente.

Cada serviço deve possuir:

- build/context correto;
- porta interna explícita;
- dependências reais quando necessárias;
- healthcheck;
- política de restart local apropriada;
- limites de recursos razoáveis;
- variáveis necessárias;
- network compatível com API/reverse proxy.

Não inventar novos serviços sem necessidade.

## Reverse proxy

Se o projeto já possuir reverse proxy, integrar os dois serviços ao padrão atual.

Não fixar domínios definitivos sem confirmação.

Para ambiente local, utilizar nomes/hosts apropriados ao Compose ou configuração parametrizável.

A infraestrutura deve permitir posteriormente algo conceitualmente equivalente a:

    usuário -> web
    admin   -> web_admin
    ambos   -> API compartilhada

mas a RTS-70 não executa configuração DNS de produção.

## Variáveis de ambiente

Separar claramente:

- variáveis públicas de frontend;
- variáveis de runtime;
- secrets.

Nunca embutir secrets em `NEXT_PUBLIC_*`.

Nunca copiar `.env` real para a imagem.

Documentar valores/exemplos necessários sem expor credenciais.

## Recursos

Definir limites razoáveis no Compose para impedir que cada frontend consuma recursos ilimitados.

Os valores devem considerar o ambiente atual e não serem tratados como sizing definitivo de produção.

Se já houver padrão de recursos no monorepo, reutilizá-lo.

## Scout obrigatório

Antes de implementar, mapear:

- estrutura atual de `apps/web`;
- estrutura atual de `apps/web_admin`;
- scripts build/start;
- Next config;
- monorepo/package manager;
- Dockerfiles existentes;
- Compose existentes;
- reverse proxy atual;
- networks;
- API compartilhada;
- portas;
- arquivos `.dockerignore`;
- padrões de healthcheck;
- documentação de infra.

Criar:

`docs/plans/RTS-70-implementation-map.md`

Depois seguir ao Implementer se não houver condição de parada.

## Estratégia esperada

Executar em pequenos lotes:

1. auditar arquitetura atual;
2. containerizar `apps/web`;
3. validar imagem `apps/web`;
4. containerizar `apps/web_admin`;
5. validar imagem `apps/web_admin`;
6. adicionar/configurar Compose;
7. adicionar healthchecks;
8. integrar reverse proxy local quando aplicável;
9. definir limites de recursos;
10. revisar secrets/contextos de build;
11. executar smoke tests;
12. atualizar documentação.

## Validações obrigatórias

Executar autonomamente, conforme scripts reais existentes:

- build de `apps/web`;
- build de `apps/web_admin`;
- typecheck aplicável de ambos;
- lint aplicável de ambos;
- `docker build` de cada imagem;
- `docker compose config`;
- subida local dos serviços necessários;
- healthcheck de `web`;
- healthcheck de `web_admin`;
- smoke HTTP de ambos;
- validação de comunicação/configuração com a API quando possível sem alterar dados;
- `git diff --check`.

Depois dos testes, encerrar os containers locais criados pela validação quando apropriado.

## Critérios de aceite

- `apps/web` gera imagem independente.
- `apps/web_admin` gera imagem independente.
- Ambos iniciam separadamente.
- Ambos respondem ao healthcheck.
- Builds são reproduzíveis.
- Bundle administrativo permanece separado.
- Compose reconhece e executa ambos.
- Configuração local não depende de secrets commitados.
- Limites de recursos estão definidos.
- Reverse proxy/local routing funciona quando aplicável.
- Documentação explica como executar.
- Nenhum deploy remoto foi realizado.

## Segurança

Inspecionar especialmente:

- `.env` acidentalmente copiado;
- tokens;
- certificados;
- chaves privadas;
- build args contendo secrets;
- secrets expostos em `NEXT_PUBLIC_*`;
- execução como root quando evitável;
- portas internas expostas desnecessariamente.

Não ampliar o escopo para uma auditoria de segurança completa.

## Condições de parada

Parar apenas se:

- a containerização exigir secret real indisponível;
- houver conflito estrutural entre a arquitetura atual e a separação web/web_admin;
- for necessária alteração de backend significativa;
- for necessária alteração de política de autenticação/RBAC/cookies/CORS fora do escopo;
- a infraestrutura exigir decisão sobre domínio/DNS de produção;
- surgir mudança arquitetural significativa não autorizada.

Não parar apenas porque:

- Dockerfile ainda não existe;
- standalone precisa ser configurado;
- healthcheck precisa ser criado;
- Compose precisa de novos serviços;
- scripts precisam de pequenos ajustes para build;
- `.dockerignore` precisa ser corrigido;
- documentação precisa ser criada.

## Resultado esperado

Arquitetura local final:

    reverse proxy / acesso local
              |
       +------+------+
       |             |
      web        web_admin
       |             |
       +------+------+
              |
             API

Cada frontend possui build e lifecycle próprios.

Verdicto final:

`READY_FOR_HUMAN_REVIEW`

ou:

`BLOCKED`